# Agent instructions

## Design rules

All UI work follows [docs/DESIGN_RULES.md](docs/DESIGN_RULES.md). In short: six semantic color tokens and no hex codes outside the token block, sentence case, no all caps or eyebrow labels, weights 400 and 500 only, one type scale, no gradients, glows, nested cards or icons in rounded boxes, shadows only on things that float.

For a redesign or cleanup pass, use the unslop skill (`/unslop` in Claude Code, enabled in `.claude/settings.json`).

## You can't say done until you've looked

Any change that affects what renders (components, pages, layouts, styles, CMS content shapes) is not done until all of these hold:

1. `bun run design:check` has been run after your last edit. It lints the source and writes full-page screenshots of every route at 1440 and 390 wide to `design-screenshots/`, plus `design-screenshots/report.md`.
2. You have opened the desktop and mobile screenshots of every page you changed and checked them against the checklist in `docs/DESIGN_RULES.md`. Use the image viewer or Read tool on the PNGs. Reading the code is not a substitute.
3. Anything that fails has been fixed, and steps 1 and 2 repeated.

Your final message names the screenshots you checked and lists any rule you knowingly left broken, with the reason. If `design:check` fails, say so plainly. Don't report the work as done.
