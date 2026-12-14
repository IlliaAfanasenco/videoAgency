import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname) } },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    // Nothing in a unit test may reach the network or keep another test's environment.
    unstubEnvs: true,
    unstubGlobals: true,
    restoreMocks: true,
  },
});
