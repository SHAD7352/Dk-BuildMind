import fs from "node:fs";
import path from "node:path";

const SRC_DIR = path.resolve(process.cwd(), "src");

const RULES = [
  {
    name: "Physical Tailwind direction utility",
    regex:
      /(?:^|[\s"'`])(?:(?:sm|md|lg|xl|2xl):)?(?:(?:ml|mr|pl|pr|left|right|border-l|border-r|rounded-l|rounded-r)-[0-9a-zA-Z[\]/._-]+|text-(?:left|right))(?=$|[\s"'`])/g,
    skipPath: (rel) => rel.includes("__tests__"),
  },
  {
    name: "Hard-coded Hex color in UI/feature code",
    regex: /#[0-9a-fA-F]{6}\b/g,
    skipPath: (rel) =>
      rel.endsWith(".css") ||
      rel.includes("mocks") ||
      rel.includes("__tests__") ||
      rel.includes("design-system"),
  },
  {
    name: "Literal currency symbol outside format/mocks",
    regex: /₹/g,
    skipPath: (rel) =>
      rel.includes("mocks") ||
      rel.includes("lib/format") ||
      rel.includes("i18n") ||
      rel.includes("__tests__"),
  },
];

function walk(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (/\.(ts|tsx|css|mjs)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

let violations = 0;

for (const file of walk(SRC_DIR)) {
  const rel = path.relative(SRC_DIR, file).replaceAll("\\", "/");
  const content = fs.readFileSync(file, "utf8");
  const lines = content.split("\n");

  for (const rule of RULES) {
    if (rule.skipPath(rel)) continue;
    lines.forEach((line, idx) => {
      rule.regex.lastIndex = 0;
      const match = rule.regex.exec(line);
      if (match) {
        violations += 1;
        console.error(
          `[hardcode-scan] ${rule.name} in src/${rel}:${idx + 1} -> ${match[0].trim()}`,
        );
      }
    });
  }
}

if (violations > 0) {
  console.error(`\nFound ${violations} regional/RTL/token hard-code violation(s).`);
  process.exit(1);
}

console.log("Hard-code scan passed cleanly (0 violations across src/).");
