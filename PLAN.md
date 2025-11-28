# Safari Extension Migration Plan

## Overview

Migrate ReplyCraft Chrome extension to Safari Web Extension for iOS and macOS using Apple's Safari Web Extension Converter and Xcode.

## Current State Analysis

### Chrome APIs Used (all compatible with Safari)
- `chrome.runtime.onMessage/sendMessage` - ✅ Supported
- `chrome.tabs.sendMessage/query` - ✅ Supported
- `chrome.storage.sync/local` - ✅ Supported
- `chrome.alarms` - ✅ Supported (Safari 15.4+)
- `chrome.commands` - ✅ Supported (macOS only)
- `chrome.runtime.onInstalled` - ✅ Supported

### Key Compatibility Issues to Address
1. **Service Worker vs Background Page**: Safari on iOS has limited service worker support; may need fallback
2. **Keyboard shortcuts**: `chrome.commands` only works on macOS, not iOS
3. **Popup behavior**: iOS Safari uses a different UI paradigm (toolbar button)
4. **Host permissions**: Need to request via Safari settings

---

## Implementation Steps

### Phase 1: Prepare Chrome Extension for Conversion

#### 1.1 Add Browser Polyfill (Optional but Recommended)
Add `webextension-polyfill` to normalize `browser.*` and `chrome.*` APIs:
```bash
npm install webextension-polyfill
npm install -D @types/webextension-polyfill
```

#### 1.2 Update Manifest for Safari Compatibility
Create `src/manifest.safari.json` with Safari-specific adjustments:
- Change `service_worker` to `scripts` array for background page fallback
- Add `browser_specific_settings` for Safari

#### 1.3 Create Safari-Specific Build Config
Add to `vite.config.ts`:
- New build target `build:safari` that outputs to `dist-safari/`
- Conditionally use background page instead of service worker

### Phase 2: Convert to Safari Extension

#### 2.1 Run Safari Web Extension Converter
```bash
# Build the extension first
npm run build:safari

# Convert to Xcode project
xcrun safari-web-extension-converter dist-safari/ \
  --project-location ./safari-extension \
  --app-name "ReplyCraft" \
  --bundle-identifier com.yourcompany.replycraft \
  --swift \
  --ios-only false \
  --macos-only false
```

This creates:
```
safari-extension/
├── ReplyCraft/                 # Shared native app code
│   ├── ReplyCraft.xcodeproj
│   ├── iOS/                    # iOS app wrapper
│   ├── macOS/                  # macOS app wrapper
│   └── Shared (Extension)/     # Web extension files
└── ReplyCraft Extension/       # Extension resources
```

#### 2.2 Configure Xcode Project
- Set deployment targets (iOS 15.0+, macOS 12.0+)
- Configure App Groups for storage sharing
- Set up signing with your Apple Developer account
- Add app icons (1024x1024 for App Store, various sizes for devices)

### Phase 3: Handle Platform Differences

#### 3.1 Service Worker Fallback
Safari iOS has intermittent service worker support. Create a background page fallback:

**Files to create:**
- `src/background/background-page.html` - HTML wrapper for iOS
- `src/background/background-page.ts` - Entry point that imports service-worker logic

**Manifest adjustment for Safari:**
```json
{
  "background": {
    "page": "background/background-page.html",
    "persistent": false
  }
}
```

#### 3.2 iOS-Specific Adaptations
- Remove keyboard shortcut reliance (FAB already exists for touch)
- Adjust popup sizing for iOS toolbar popover
- Handle iOS Safari's tab access limitations

#### 3.3 Conditional Feature Detection
Add utility to detect Safari and iOS:
```typescript
// src/shared/platform.ts
export const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
export const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
```

### Phase 4: Build System Updates

#### 4.1 Add Safari Build Scripts to package.json
```json
{
  "scripts": {
    "build:safari": "tsc && vite build --config vite.config.safari.ts",
    "convert:safari": "xcrun safari-web-extension-converter dist-safari/ --project-location ./safari-extension --app-name ReplyCraft --bundle-identifier com.yourcompany.replycraft --swift --copy-resources"
  }
}
```

#### 4.2 Create Safari Vite Config
Create `vite.config.safari.ts`:
- Output to `dist-safari/`
- Use `manifest.safari.json`
- Build background page instead of service worker

### Phase 5: Testing

#### 5.1 macOS Testing
1. Open `safari-extension/ReplyCraft.xcodeproj` in Xcode
2. Select macOS target, build and run
3. Enable extension in Safari > Preferences > Extensions
4. Grant permissions for reddit.com, twitter.com, facebook.com

#### 5.2 iOS Testing
1. Connect iPhone/iPad or use Simulator
2. Select iOS target, build and run
3. On device: Settings > Safari > Extensions > ReplyCraft
4. Grant permissions per-site

### Phase 6: App Store Submission

#### 6.1 Prepare Store Assets
- Screenshots (6.5" iPhone, 12.9" iPad, Mac)
- App description and keywords
- Privacy policy URL (required - mentions API key storage)
- App icons in all required sizes

#### 6.2 Submit for Review
1. Archive in Xcode (Product > Archive)
2. Upload to App Store Connect
3. Fill in metadata
4. Submit for review

---

## File Changes Summary

### New Files to Create
| File | Purpose |
|------|---------|
| `src/manifest.safari.json` | Safari-specific manifest |
| `src/background/background-page.html` | Background page for iOS fallback |
| `src/background/background-page.ts` | Background page entry point |
| `src/shared/platform.ts` | Platform detection utilities |
| `vite.config.safari.ts` | Safari build configuration |
| `safari-extension/` | Xcode project (generated) |

### Files to Modify
| File | Changes |
|------|---------|
| `package.json` | Add Safari build scripts |
| `src/background/service-worker.ts` | Export functions for background page |
| `src/popup/popup.html` | iOS-friendly sizing adjustments |

---

## Timeline Estimate

| Phase | Effort |
|-------|--------|
| Phase 1: Preparation | ~2 hours |
| Phase 2: Conversion | ~1 hour |
| Phase 3: Platform fixes | ~3-4 hours |
| Phase 4: Build system | ~1 hour |
| Phase 5: Testing | ~2-3 hours |
| Phase 6: Submission | ~2-3 hours |

**Total: ~12-15 hours of development work**

---

## Risks and Mitigations

| Risk | Mitigation |
|------|------------|
| iOS service worker instability | Background page fallback already planned |
| Safari storage quota limits | Current cache limits are conservative |
| App Store rejection | Clear privacy policy, no tracking claims |
| Platform-specific bugs | Thorough testing phase, Safari-specific error handling |

---

## Post-Migration Maintenance

- Both Chrome and Safari builds from same codebase
- CI/CD pipeline should build both targets
- Test changes on both browsers before release
- Safari reviews take 24-48 hours typically
