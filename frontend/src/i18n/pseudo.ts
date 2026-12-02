/**
 * Generates an expanded pseudo-locale string (~1.4x length with accented brackets)
 * to catch clipped badges, fixed-width headers, and flex overflow issues.
 */
const ACCENT_MAP: Record<string, string> = {
  a: "ȧ",
  e: "ḗ",
  i: "ḯ",
  o: "ṓ",
  u: "ū",
  A: "Ȧ",
  E: "Ḗ",
  I: "Ḯ",
  O: "Ṓ",
  U: "Ū",
};

export function toPseudoLocale(input: string): string {
  const transformed = input.replace(/[aeiouAEIOU]/g, (ch) => ACCENT_MAP[ch] ?? ch);
  const padLength = Math.max(2, Math.ceil(input.length * 0.35));
  const pad = "~".repeat(Math.min(padLength, 12));
  return `[${transformed} ${pad}]`;
}
