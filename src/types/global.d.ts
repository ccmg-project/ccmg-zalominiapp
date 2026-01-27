/**
 * Global type declarations for custom window properties
 */

/**
 * Zalo JavaScript Interface
 * Available on Android devices for native bridge communication
 */
interface ZaloJavaScriptInterface {
    getStatusBarHeight: () => number;
    closeApp: () => void;
}

/**
 * Application Configuration
 */
interface AppConfig {
    app: {
        title: string;
    };
}

/**
 * Extend Window interface with custom properties
 */
declare global {
    interface Window {
        ZaloJavaScriptInterface?: ZaloJavaScriptInterface;
        APP_CONFIG?: AppConfig;
    }
}

// This export is needed to make this file a module
export { };
