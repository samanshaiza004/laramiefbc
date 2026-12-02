/** Runs the design lint and the screenshot audit, and fails if either fails. See docs/DESIGN_RULES.md. */
const run = (cmd: string[]) => Bun.spawnSync(cmd, { stdio: ["inherit", "inherit", "inherit"] }).exitCode;

const lint = run(["bun", "scripts/design-lint.ts"]);
const screens = run(["bunx", "playwright", "test", "--config", "playwright.design.config.ts"]);

console.log(`\nScreenshots: design-screenshots/desktop and design-screenshots/mobile`);
console.log(`Audit report: design-screenshots/report.md`);
console.log(`Look at the screenshots for every page you changed before calling it done.`);
process.exit(lint || screens ? 1 : 0);
