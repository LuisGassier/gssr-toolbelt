import { defineConfig } from "vite";

export default defineConfig({
  build: {
    // three.js is intentionally split into a lazy scene chunk; keep the build output quiet
    chunkSizeWarningLimit: 800,
  },
});
