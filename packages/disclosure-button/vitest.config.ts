import { defineConfig } from "vitest/config";
import { browser } from "../utils/vitest.browser";

// Real browsers: focus and hidden="until-found" need an engine.
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    browser,
  },
});
