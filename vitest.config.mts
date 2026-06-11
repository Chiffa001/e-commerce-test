import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const require = createRequire(import.meta.url);
const serverOnlyEmpty = require.resolve("server-only").replace(/index\.js$/, "empty.js");

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "server-only": serverOnlyEmpty,
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
