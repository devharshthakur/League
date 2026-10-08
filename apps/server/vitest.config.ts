import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    server: {
      deps: {
        // Run @league/shared's raw TypeScript source through Vite instead of Node.
        inline: ["@league/shared"],
      },
    },
  },
});
