import '@testing-library/jest-dom';

// Mock window.APP_CONFIG
global.window.APP_CONFIG = {
    app: {
        title: 'CCMG Zalo Mini App'
    }
};

// Mock Zalo SDK
global.window.ZaloJavaScriptInterface = {
    getStatusBarHeight: () => 0,
    closeApp: () => { },
};

// Suppress console errors in tests (optional)
const originalError = console.error;
beforeAll(() => {
    console.error = (...args: any[]) => {
        if (
            typeof args[0] === 'string' &&
            args[0].includes('Warning: ReactDOM.render')
        ) {
            return;
        }
        originalError.call(console, ...args);
    };
});

afterAll(() => {
    console.error = originalError;
});
