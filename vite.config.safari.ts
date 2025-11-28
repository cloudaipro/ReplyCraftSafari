import { defineConfig } from 'vite';
import { resolve } from 'path';
import { copyFileSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'fs';

// Safari build configuration
// Unlike Chrome build (uses CRXJS), this manually bundles extension files
export default defineConfig({
  root: 'src',
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@shared': resolve(__dirname, 'src/shared'),
      '@background': resolve(__dirname, 'src/background'),
      '@content': resolve(__dirname, 'src/content'),
      '@popup': resolve(__dirname, 'src/popup'),
      '@adapters': resolve(__dirname, 'src/platform-adapters'),
    },
  },
  build: {
    outDir: resolve(__dirname, 'dist-safari'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        'background/background-page': resolve(__dirname, 'src/background/background-page.ts'),
        'content/content-script': resolve(__dirname, 'src/content/content-script.ts'),
        'popup/popup': resolve(__dirname, 'src/popup/popup.ts'),
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
    // Inline dynamic imports for Safari compatibility
    target: 'esnext',
    minify: 'esbuild',
    sourcemap: false,
  },
  plugins: [
    {
      name: 'safari-extension-assets',
      closeBundle() {
        const distDir = resolve(__dirname, 'dist-safari');

        // Ensure directories exist
        const dirs = ['icons', 'popup', 'popup/styles'];
        for (const dir of dirs) {
          const dirPath = resolve(distDir, dir);
          if (!existsSync(dirPath)) {
            mkdirSync(dirPath, { recursive: true });
          }
        }

        // Copy Safari manifest as manifest.json
        copyFileSync(
          resolve(__dirname, 'src/manifest.safari.json'),
          resolve(distDir, 'manifest.json')
        );

        // Copy icons
        const iconSizes = ['16', '32', '48', '128'];
        for (const size of iconSizes) {
          const srcIcon = resolve(__dirname, 'src/icons', `icon${size}.png`);
          const destIcon = resolve(distDir, 'icons', `icon${size}.png`);
          if (existsSync(srcIcon)) {
            copyFileSync(srcIcon, destIcon);
          }
        }

        // Copy popup HTML and fix script reference
        const popupHtmlSrc = resolve(__dirname, 'src/popup/popup.html');
        const popupHtmlDest = resolve(distDir, 'popup/popup.html');
        let popupHtml = readFileSync(popupHtmlSrc, 'utf-8');
        // Change popup.ts to popup.js for production build
        popupHtml = popupHtml.replace('src="popup.ts"', 'src="popup.js"');
        writeFileSync(popupHtmlDest, popupHtml);

        // Copy popup CSS
        const cssSrc = resolve(__dirname, 'src/popup/styles/popup.css');
        const cssDest = resolve(distDir, 'popup/styles/popup.css');
        if (existsSync(cssSrc)) {
          copyFileSync(cssSrc, cssDest);
        }

        console.log('Safari extension assets copied successfully');
      },
    },
  ],
});
