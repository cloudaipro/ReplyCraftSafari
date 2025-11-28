/**
 * Platform Detection Utilities
 *
 * Detects the current browser and platform for conditional behavior
 */

/**
 * Detect if running in Safari
 */
export function isSafari(): boolean {
  // Check for Safari-specific properties
  // Safari has 'safari' in window but not 'chrome.runtime'
  // Also check user agent as fallback
  if (typeof navigator === 'undefined') {
    return false;
  }

  const ua = navigator.userAgent.toLowerCase();

  // Safari on macOS or iOS
  const isSafariBrowser = /safari/i.test(ua) && !/chrome|chromium|crios|edg/i.test(ua);

  // Also check for Safari extension environment
  const hasSafariExtension =
    typeof window !== 'undefined' && 'safari' in window && 'extension' in (window as { safari?: { extension?: unknown } }).safari!;

  return isSafariBrowser || hasSafariExtension;
}

/**
 * Detect if running on iOS (iPhone, iPad, iPod)
 */
export function isIOS(): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }

  // Check for iOS devices
  const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent);

  // Also check for iPad on iOS 13+ which reports as Mac
  const isIPadOS =
    navigator.userAgent.includes('Mac') && 'ontouchend' in document;

  return isIOSDevice || isIPadOS;
}

/**
 * Detect if running on macOS
 */
export function isMacOS(): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }

  return /Mac/.test(navigator.userAgent) && !isIOS();
}

/**
 * Detect if running in Chrome
 */
export function isChrome(): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }

  return /chrome/i.test(navigator.userAgent) && !/edg/i.test(navigator.userAgent);
}

/**
 * Check if keyboard shortcuts are supported
 * (Safari on iOS doesn't support chrome.commands)
 */
export function supportsKeyboardShortcuts(): boolean {
  return !isIOS();
}

/**
 * Check if the browser supports service workers for extensions
 */
export function supportsServiceWorker(): boolean {
  // Chrome fully supports service workers
  // Safari 15.4+ supports them but iOS has limitations
  if (isChrome()) {
    return true;
  }

  if (isSafari()) {
    // macOS Safari supports service workers
    // iOS Safari has intermittent support
    return isMacOS();
  }

  return false;
}

/**
 * Get the current platform name for logging/debugging
 */
export function getPlatformName(): string {
  if (isSafari()) {
    if (isIOS()) {
      return 'Safari iOS';
    }
    return 'Safari macOS';
  }

  if (isChrome()) {
    return 'Chrome';
  }

  return 'Unknown';
}
