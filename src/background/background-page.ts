/**
 * Background Page Entry Point (Safari)
 *
 * This file serves as the entry point for Safari's background page.
 * Safari on iOS has limited service worker support, so we use a background
 * page instead which provides more reliable execution.
 *
 * This simply imports the service worker module which handles all initialization.
 */

// Import service worker - all initialization happens at module level
import './service-worker';

// Log Safari-specific initialization
console.log('[ReplyCraft] Safari background page initialized');
