import { defineConfig } from "vitest/config";
import { browser } from "../utils/vitest.browser";

// Real browsers: the keys and the input need an engine.
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    browser,
  },
});
