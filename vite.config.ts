import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "path";

export default defineConfig(({ mode }) => {
  const isLib = mode === "production";

  return {
    plugins: [tailwindcss(), react()],
    resolve: {
      alias: {
        "@": resolve(__dirname, "src"),
      },
    },
    build: isLib
      ? {
          lib: {
            entry: resolve(__dirname, "src/widget.tsx"),
            name: "DiomBookingWidget",
            fileName: "widget",
            formats: ["umd"],
          },
          rollupOptions: {
            // Bundle React inside — no external deps for embeddable widget
            external: [],
            output: {
              exports: "named",
              globals: {},
              assetFileNames: "widget.[ext]",
            },
          },
          cssCodeSplit: false,
          minify: true,
          sourcemap: false,
        }
      : {
          outDir: "dist-dev",
        },
    server: {
      port: 5174,
    },
  };
});
