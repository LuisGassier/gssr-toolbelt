import { defineConfig } from "vite";
export default defineConfig({
  server: { port: 4322, strictPort: true },
  preview: { port: 4322, strictPort: true },
  build: { target: "es2022", cssMinify: true },
});
