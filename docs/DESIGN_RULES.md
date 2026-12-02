# Design rules

These rules apply to every page, component and style in this repo. They are adapted from [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. The full unslop skill is installed for this project; run it with `/unslop` when a screen needs a real redesign pass.

The short version: quiet, neutral chrome; one accent that only appears when something is active or selected; one type scale with two weights. The richness goes into the photography and the words, not the chrome.

## Tokens

There are six semantic color tokens. Nothing else.

| Token | Use |
| --- | --- |
| `background` | The page |
| `surface` | A section or panel that needs to sit apart from the page |
| `foreground` | Primary text, icons, primary buttons |
| `text-secondary` | Supporting text, captions, meta |
| `border` | Hairlines and dividers |
| `accent` | Active, selected or current state. The primary action. Nothing else |

- **No hex codes.** Hex, `rgb()`, `rgba()` and `hsl()` values live in exactly one place: the token block at the top of `src/styles/global.css`. Components, pages and every other rule use `var(--color-…)` or the matching Tailwind token class. A `#7c3aed` anywhere else is a bug.
- Need a translucent version of a token? Use `color-mix(in srgb, var(--color-foreground) 12%, transparent)`, not a new literal.
- Surfaces stay neutral. A section background is `background` or `surface`, never `accent`.
- The accent only shows up when something is actually active, selected or the one primary action on the screen. If you can't say which state it marks, it shouldn't be accent colored.
- Don't add a token to solve a single case. If the six don't cover it, the design is asking for too much.

## Type

- **One scale, two weights.** Sizes come from the scale below. Weights are 400 (regular) and 500 (medium). No 600, 700, 800 or 900, so no 19px semibold headings out of nowhere.
- Hierarchy comes from size and color, not weight.
- **Sentence case everywhere.** Headings, buttons, nav, labels, form fields, captions. `Plan your visit`, not `Plan Your Visit` or `PLAN YOUR VISIT`. Proper nouns keep their capitals.
- **No all caps.** No `text-transform: uppercase`, no `uppercase` class, no strings typed in capitals. Acronyms that really are acronyms are the only exception.
- **No eyebrow labels.** No small tracked kicker above a heading (`.eyebrow`, `OUR MISSION`, `— ABOUT US`). If a heading needs a label to make sense, rewrite the heading.
- No negative letter spacing below 16px. Display text from 40px can go to `-0.02em`, from 56px to `-0.03em`. No wide tracking on small text.
- No italic for emphasis. No gradient or shadowed text.

| Step | Size | Use |
| --- | --- | --- |
| `sm` | 0.875rem | Captions, meta, form help |
| `base` | 1rem | Body, nav, buttons, labels |
| `lg` | 1.25rem | Lead paragraphs, small headings |
| `xl` | 1.75rem | Section subheadings |
| `2xl` | 2.5rem | Section headings |
| `display` | clamp(3rem, 7vw, 5rem) | Page titles and the home hero only |

## Surfaces and depth

- **No gradients.** Not on backgrounds, buttons, text, borders or image overlays.
- **No glow.** No colored shadows, `text-shadow`, `drop-shadow` or blur halos.
- **No nested cards.** A bordered or filled box never sits inside another bordered or filled box. Use spacing and a hairline instead.
- **Shadows only on things that float.** Menus, popovers, dialogs, toasts. Sections, cards, buttons, inputs and images sit flat. A floating shadow is neutral and soft, like `0 8px 24px color-mix(in srgb, var(--color-foreground) 8%, transparent)`.
- **No icons in rounded boxes.** An icon sits inline next to its text, in the text's color. No tinted squircle or circle behind it.
- Borders are hairlines from the `border` token.
- Radius is small and consistent: controls and images use the same step. Not everything is a pill.

## Spacing and layout

- Everything sits on a 4px grid. No one-off values like `13px` or `.72rem` that land off the grid.
- Equal things get equal sizes: one row height per list, one padding per set of siblings.
- Space inside a group is smaller than space between groups.
- One primary action and at most one secondary action per block.

## Copy

- Say what the church does and for whom, in plain words, using facts already in the CMS. Don't invent claims.
- No exclamation marks in interface text. No trailing periods on headings, labels or buttons.
- No hype words (seamless, unlock, transform your life, journey) and no greeting headlines.

## Motion

- Hover and focus are a quick color or surface change. Nothing scales, slides or bounces on hover.
- Transition color, background, border, opacity and transform only, never `all`, width, height or padding.
- Respect `prefers-reduced-motion`.

## Done means checked

A UI change isn't done until it has been looked at, not just compiled. Before saying any UI work is done:

1. Run `bun run design:check`. It lints for hex codes and banned styles, takes full-page screenshots of every route at desktop (1440 wide) and mobile (390 wide) into `design-screenshots/`, and audits the rendered styles against these rules.
2. Open the screenshots for every page you touched, desktop and mobile, and look at them. The automated audit can't judge nested cards, awkward spacing, title case in content, or an accent used where nothing is active.
3. Go through the checklist below against what you see in the screenshots. Fix anything that fails and repeat from step 1.
4. In your final message, say which screenshots you checked and list any rule you knowingly left broken and why.

If `design:check` fails, the work is not done, even if the build and the other tests pass.

### Checklist

- [ ] No hex, rgb or hsl literals outside the token block
- [ ] Only the six tokens are used; surfaces are neutral; accent marks only active, selected or primary
- [ ] Sentence case everywhere, nothing in all caps, no eyebrow labels
- [ ] Only 400 and 500 weights; every size is on the scale
- [ ] No gradients, glows, text shadows or nested cards
- [ ] Shadows only on floating elements
- [ ] No icons in rounded boxes
- [ ] Spacing on the 4px grid; siblings match
- [ ] No exclamation marks or trailing periods on short strings
- [ ] Desktop and mobile screenshots both looked at
