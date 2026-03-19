import { defineConfig } from "vite";
import zaloMiniApp from "zmp-vite-plugin";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default () => {
  return defineConfig({
    root: "./src",
    base: "./", // Quan trọng cho đường dẫn chunk
    plugins: [zaloMiniApp(), react()],
    build: {
      target: "es2015",
      modulePreload: false, // Tắt preload để tránh lỗi "outside a module"
      assetsInlineLimit: 0,
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("node_modules")) {
              if (id.includes("driver.js")) return "vendor-driver";
              if (id.includes("swiper")) return "vendor-swiper";
              if (id.includes("zmp-sdk") || id.includes("zmp-ui"))
                return "vendor-zalo";
              return "vendor-core";
            }
          },
        },
      },
    },
    resolve: {
      alias: {
        "@": "/src",
      },
    },
  });
};
