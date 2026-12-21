import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (relative: string) =>
  fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  test: { include: ["tests/unit/**/*.test.ts"] },
  resolve: {
    alias: {
      "@": path("./src"),
      // `server-only` throws outside a React Server Component.
      "server-only": path("./node_modules/server-only/empty.js"),
    },
  },
});
