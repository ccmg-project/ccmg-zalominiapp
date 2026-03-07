module.exports = {
  darkMode: ["selector", '[zaui-theme="dark"]'],
  purge: {
    enabled: true,
    content: ["./src/**/*.{js,jsx,ts,tsx,vue}"],
  },
  theme: {
    extend: {
      fontFamily: {
        mono: ["Roboto Mono", "monospace"],
        secondary: ["'Lexend'", "sans-serif"],
      },
      padding: {
        "safe-0":
          "calc(var(--zaui-safe-area-inset-top, env(safe-area-inset-top, 0px)) + 0px)",
        "safe-2":
          "calc(var(--zaui-safe-area-inset-top, env(safe-area-inset-top, 0px)) + 8px)",
        "safe-4":
          "calc(var(--zaui-safe-area-inset-top, env(safe-area-inset-top, 0px)) + 16px)",
        "safe-10":
          "calc(var(--zaui-safe-area-inset-top, env(safe-area-inset-top, 0px)) + 40px)",
        "safe-14":
          "calc(var(--zaui-safe-area-inset-top, env(safe-area-inset-top, 0px)) + 52px)",
        "safe-55":
          "calc(var(--zaui-safe-area-inset-top, env(safe-area-inset-top, 0px)) + 55px)",
      },
    },
  },
};
