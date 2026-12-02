import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

// Screenshot and rendered-style audit for docs/DESIGN_RULES.md. Run with `bun run design:check`.
export default defineConfig({
  ...base,
  testDir: "./tests/design",
  testMatch: "**/*.design.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  // The dev server resizes full-size photos on first request, which can take a while.
  timeout: 120_000,
  globalSetup: "./tests/design/global-setup.ts",
  reporter: "list",
  projects: [{ name: "design" }],
});
