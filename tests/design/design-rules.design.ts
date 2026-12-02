/**
 * Screenshots every route at desktop and mobile widths and audits the rendered styles
 * against docs/DESIGN_RULES.md. Output lands in design-screenshots/ (gitignored).
 * The audit catches what can be measured. The screenshots still have to be looked at.
 */
import { expect, test, type Page } from "@playwright/test";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const outDir = "design-screenshots";
const auditDir = `${outDir}/.audit`;
const routes = [
  "/",
  "/about",
  "/visit",
  "/connect",
  "/missions-and-ministries",
  "/sermons",
  "/sermons/:first",
  "/events",
  "/leadership",
  "/give",
  "/contact",
  "/404",
];
const viewports = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
} as const;

// The token block in global.css is the only source of allowed colors.
const css = readFileSync("src/styles/global.css", "utf8");
const themeBlock = css.match(/@theme[^{]*\{([\s\S]*?)\n\}/)?.[1] ?? "";
const tokenColors = [...themeBlock.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)].map(([, hex]) => {
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
});

type Violation = { rule: string; where: string; sample: string };
type Row = Violation & { pages: Set<string> };

function slugFor(route: string) {
  return route === "/" ? "home" : route.replace(/^\//, "").replace(/[/:]/g, "-");
}

async function settle(page: Page) {
  // Walk the page so lazy images load, then return to the top.
  // The dev server resizes images on first request, which can take a few seconds.
  await page.evaluate(async () => {
    for (const img of document.images) img.loading = "eager";
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
    const loaded = (img: HTMLImageElement) =>
      img.complete && img.naturalWidth > 0
        ? null
        : new Promise((r) => { img.addEventListener("load", r, { once: true }); img.addEventListener("error", r, { once: true }); });
    await Promise.race([Promise.all([...document.images].map(loaded)), new Promise((r) => setTimeout(r, 20_000))]);
    // Large photos can be loaded but not yet decoded, which paints them blank in a full-page capture.
    await Promise.all([...document.images].map((img) => img.decode().catch(() => null)));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}

async function audit(page: Page, viewportWidth: number): Promise<Violation[]> {
  return page.evaluate(
    ({ tokenColors, viewportWidth }) => {
      const out: Array<{ rule: string; where: string; sample: string }> = [];
      const scale = [14, 16, 20, 28, 40];
      const displayMin = 48;
      const displayMax = 80;

      const describe = (el: Element) => {
        const classes = [...el.classList].slice(0, 2).map((c) => `.${c}`).join("");
        if (classes || el.id) return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${classes}`;
        const parent = el.parentElement?.closest("[class]");
        const ctx = parent ? `.${parent.classList[0]} ` : "";
        return `${ctx}${el.tagName.toLowerCase()}`;
      };
      const ownText = (el: Element) =>
        [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent ?? "").join(" ").replace(/\s+/g, " ").trim();
      const rgba = (value: string) => {
        // color-mix() and other modern colors come back as color(srgb r g b / a) with 0 to 1 channels.
        const srgb = value.match(/color\(srgb ([^)]+)\)/);
        if (srgb) {
          const parts = srgb[1].split(/[\s/]+/).filter(Boolean).map(Number);
          return { rgb: parts.slice(0, 3).map((v) => Math.round(v * 255)), a: parts[3] ?? 1 };
        }
        const m = value.match(/rgba?\(([^)]+)\)/);
        if (!m) return null;
        const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
        return { rgb: parts.slice(0, 3), a: parts[3] ?? 1 };
      };
      const isToken = (value: string) => {
        const c = rgba(value);
        if (!c || c.a === 0) return true;
        return tokenColors.some((t) => t.every((v, i) => Math.abs(v - c.rgb[i]) <= 2));
      };
      const visible = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
      };
      const add = (rule: string, el: Element, sample = "") => out.push({ rule, where: describe(el), sample: sample.slice(0, 60) });

      for (const el of document.querySelectorAll("body *")) {
        if (el.closest("svg") && el.tagName.toLowerCase() !== "svg") continue;
        if (el.closest(".visually-hidden, .skip-link") || !visible(el)) continue;
        const s = getComputedStyle(el);
        const text = ownText(el);
        const size = parseFloat(s.fontSize);

        if (text) {
          const weight = Number(s.fontWeight);
          if (weight !== 400 && weight !== 500) add(`Weight ${weight} (only 400 and 500)`, el, text);
          if (s.textTransform === "uppercase") add("All caps via text-transform", el, text);
          else if (/[A-Z]{2,}\s+[A-Z]{2,}/.test(text) && text === text.toUpperCase()) add("All caps typed in", el, text);
          const tracking = parseFloat(s.letterSpacing) || 0;
          if (size < 16 && tracking / size > 0.04) add("Tracked small label (eyebrow style)", el, text);
          if (size < 16 && tracking < 0) add("Negative tracking under 16px", el, text);
          const onScale = scale.some((step) => Math.abs(step - size) < 0.6) || (size >= displayMin - 0.6 && size <= displayMax + 0.6);
          if (!onScale) add(`Font size ${Math.round(size * 10) / 10}px off the scale`, el, text);
          if (s.fontStyle === "italic" && !["cite", "blockquote", "q"].includes(el.tagName.toLowerCase())) add("Italic", el, text);
          if (!isToken(s.color)) add(`Text color ${s.color} is not a token`, el, text);
          if (text.includes("!")) add("Exclamation mark", el, text);
        }

        if ([...el.classList].some((c) => c.includes("eyebrow") || c.includes("kicker"))) add("Eyebrow label", el, text || el.textContent?.trim() || "");

        for (const pseudo of [null, "::before", "::after"] as const) {
          const ps = pseudo ? getComputedStyle(el, pseudo) : s;
          if (pseudo && (ps.content === "none" || ps.content === "normal")) continue;
          const label = pseudo ?? "";
          if (ps.backgroundImage.includes("gradient")) add(`Gradient${label && ` on ${label}`}`, el);
          if (ps.textShadow !== "none") add(`Text shadow${label && ` on ${label}`}`, el);
          if (ps.filter.includes("drop-shadow")) add("Glow (drop-shadow)", el);
          if (!isToken(ps.backgroundColor)) add(`Background ${ps.backgroundColor} is not a token${label && ` (${label})`}`, el);
        }

        const floating = ["fixed", "absolute"].includes(s.position) || el.matches("dialog, [popover], [role=menu], [role=dialog], [role=tooltip]");
        if (s.boxShadow !== "none" && !floating) add("Shadow on something that doesn't float", el);

        for (const side of ["Top", "Right", "Bottom", "Left"] as const) {
          if (parseFloat(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== "none" && !isToken(s[`border${side}Color`])) {
            add(`Border ${s[`border${side}Color`]} is not a token`, el);
            break;
          }
        }

        // Icon sitting in a small rounded, filled or bordered box.
        const isIcon = el.tagName.toLowerCase() === "svg" || (el.tagName.toLowerCase() === "img" && el.getBoundingClientRect().width <= 40);
        const box = el.parentElement;
        if (isIcon && box) {
          const bs = getComputedStyle(box);
          const r = box.getBoundingClientRect();
          const filled = (rgba(bs.backgroundColor)?.a ?? 0) > 0 || parseFloat(bs.borderTopWidth) > 0;
          if (filled && parseFloat(bs.borderTopLeftRadius) > 0 && r.width <= 72 && r.height <= 72) add("Icon in a rounded box", box);
        }
      }

      if (document.documentElement.scrollWidth > viewportWidth) out.push({ rule: "Horizontal overflow", where: "html", sample: `${document.documentElement.scrollWidth}px wide` });
      return out;
    },
    { tokenColors, viewportWidth },
  );
}

for (const [name, size] of Object.entries(viewports)) {
  test.describe(name, () => {
    test.use({ viewport: size });

    for (const route of routes) {
      test(route, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        let target = route;
        if (route === "/sermons/:first") {
          await page.goto("/sermons");
          const href = await page.locator('main a[href^="/sermons/"]').first().getAttribute("href");
          test.skip(!href, "No sermon detail page to check");
          target = href!;
        }
        await page.goto(target);
        // The Astro dev toolbar isn't part of the site.
        await page.addStyleTag({ content: "astro-dev-toolbar { display: none !important; }" });
        await settle(page);
        mkdirSync(`${outDir}/${name}`, { recursive: true });
        await page.screenshot({ path: `${outDir}/${name}/${slugFor(route)}.png`, fullPage: true });

        // Results go to disk: a failed test restarts the worker, which would wipe anything held in memory.
        const violations = await audit(page, size.width);
        mkdirSync(auditDir, { recursive: true });
        writeFileSync(`${auditDir}/${name}-${slugFor(route)}.json`, JSON.stringify({ page: `${route} (${name})`, violations }));
        const summary = [...new Set(violations.map((v) => `${v.rule} at ${v.where}`))].slice(0, 10).join("\n  ");
        expect(violations.length, `Design rule violations on ${route} (${name}). Full list in ${outDir}/report.md\n  ${summary}`).toBe(0);
      });
    }
  });
}

test("every page captured, report written", () => {
  const expected = Object.keys(viewports).flatMap((name) => routes.map((route) => `${name}-${slugFor(route)}.json`));
  const written = existsSync(auditDir) ? readdirSync(auditDir) : [];
  const found = new Map<string, Row>();
  for (const file of written) {
    const { page, violations } = JSON.parse(readFileSync(`${auditDir}/${file}`, "utf8")) as { page: string; violations: Violation[] };
    for (const v of violations) {
      const key = `${v.rule}|${v.where}`;
      const row = found.get(key) ?? { ...v, pages: new Set<string>() };
      row.pages.add(page);
      found.set(key, row);
    }
  }
  const missing = expected.filter((file) => !written.includes(file)).map((file) => file.replace(/\.json$/, ""));
  const rows = [...found.values()];
  const byRule = Map.groupBy(rows, (r) => r.rule.replace(/ \d+(\.\d+)?px| rgba?\([^)]*\)/g, " …"));
  const lines = [
    "# Design rules audit",
    "",
    "Generated by `bun run design:check` against docs/DESIGN_RULES.md. Screenshots are next to this file.",
    "",
    rows.length === 0 ? "No measurable violations. Now look at the screenshots." : `${rows.length} distinct violations.`,
    ...(missing.length ? ["", `Not captured (the page failed to load or timed out): ${missing.join(", ")}`] : []),
  ];
  for (const [rule, items] of byRule) {
    lines.push("", `## ${rule} (${items.length})`, "");
    for (const r of items) lines.push(`- \`${r.where}\`${r.sample ? ` "${r.sample}"` : ""}${r.rule !== rule ? ` (${r.rule})` : ""} on ${[...r.pages].join(", ")}`);
  }
  mkdirSync(outDir, { recursive: true });
  writeFileSync(`${outDir}/report.md`, `${lines.join("\n")}\n`);

  expect(missing, `Pages not captured. Look at the failures above`).toEqual([]);
});
