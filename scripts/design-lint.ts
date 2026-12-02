/**
 * Static checks for docs/DESIGN_RULES.md.
 * Color literals may only appear inside the `@theme` token block of src/styles/global.css.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const tokenFile = "src/styles/global.css";

type Finding = { file: string; line: number; rule: string; text: string };
const findings: Finding[] = [];

const colorLiteral = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(/;
const rules: Array<{ rule: string; pattern: RegExp }> = [
  { rule: "Color literal outside the token block", pattern: colorLiteral },
  { rule: "Weight other than 400 or 500", pattern: /font-weight:\s*(?:[6-9]00|bold|bolder)\b|\bfont-(?:semibold|bold|extrabold|black)\b/ },
  { rule: "All caps", pattern: /text-transform:\s*uppercase|\buppercase\b(?=[^"'`]*["'`])/ },
  { rule: "Eyebrow label", pattern: /\beyebrow\b/ },
  { rule: "Gradient", pattern: /gradient\(|\bbg-gradient-|\bbg-linear-|\bbg-radial-/ },
  { rule: "Glow or text shadow", pattern: /text-shadow:|drop-shadow\(|\btext-shadow-|\bdrop-shadow-/ },
  { rule: "Transition on all", pattern: /transition:\s*all\b|\btransition-all\b/ },
];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

/** Returns only the parts of a file that hold styles or class lists, keeping line numbers. */
function styleRegions(file: string, source: string): string[] {
  const lines = source.split("\n");
  if (file.endsWith(".css")) {
    if (file !== tokenFile) return lines;
    // Blank out the @theme token block, the one place literals are allowed.
    let inTheme = false;
    return lines.map((line) => {
      if (/^@theme\b/.test(line)) inTheme = true;
      const masked = inTheme ? "" : line;
      if (inTheme && /^}/.test(line)) inTheme = false;
      return masked;
    });
  }
  // .astro / .ts / .tsx: <style> blocks, style attributes and class lists.
  let inStyle = false;
  return lines.map((line) => {
    if (/<style\b/.test(line)) inStyle = true;
    const keep = inStyle ? line : (line.match(/(?:style|class|className)=(?:"[^"]*"|'[^']*'|\{`[^`]*`\})/g) ?? []).join(" ");
    if (/<\/style>/.test(line)) inStyle = false;
    return keep;
  });
}

for (const path of walk(join(root, "src"))) {
  const file = relative(root, path);
  if (!/\.(css|astro|tsx?)$/.test(file)) continue;
  const regions = styleRegions(file, readFileSync(path, "utf8"));
  regions.forEach((text, index) => {
    for (const { rule, pattern } of rules) {
      if (pattern.test(text)) findings.push({ file, line: index + 1, rule, text: text.trim().slice(0, 140) });
    }
  });
}

if (findings.length === 0) {
  console.log("design-lint: no violations");
  process.exit(0);
}

const byRule = Map.groupBy(findings, (f) => f.rule);
for (const [rule, items] of byRule) {
  console.log(`\n${rule} (${items.length})`);
  for (const f of items) console.log(`  ${f.file}:${f.line}  ${f.text}`);
}
console.log(`\ndesign-lint: ${findings.length} violations of docs/DESIGN_RULES.md`);
process.exit(1);
