import { defineConfig } from "vitest/config";
import { browser } from "../utils/vitest.browser";

// Real browsers: focus and pointer presses need an engine.
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    browser,
  },
});
