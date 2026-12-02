import { defineConfig } from "vitest/config";
import { browser } from "../utils/vitest.browser";

// Real browsers: clicks, keys and transitions need an engine.
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    browser,
  },
});
