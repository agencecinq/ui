import { defineConfig } from "vitest/config";
import { browser } from "./vitest.browser";

// Real browsers: pointer capture and pointer events only exist in an engine.
// One file at a time: the drag and dialog tests drive the one real mouse of
// the browser, which test files running side by side would share.
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    fileParallelism: false,
    browser,
  },
});
