import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const PHYSICAL_DIR_REGEX =
  "(?:^|\\s)(?:(?:sm|md|lg|xl|2xl):)?(?:(?:ml|mr|pl|pr|left|right|border-l|border-r|rounded-l|rounded-r)-[0-9a-zA-Z\\[\\]/._-]+|text-(?:left|right))(?:\\s|$)";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      "playwright-report/**",
      "test-results/**",
      "src/lib/api/schema.d.ts",
    ],
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-console": ["error", { allow: ["warn", "error"] }],
      "@typescript-eslint/no-explicit-any": "error",
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/features/*/*", "!@/features/*/index"],
              message:
                "Import features through their public index.ts only (e.g. '@/features/scheduling').",
            },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: `Literal[value=/${PHYSICAL_DIR_REGEX}/]`,
          message:
            "Use RTL-safe logical Tailwind utilities (ms-, me-, ps-, pe-, start-, end-, text-start, text-end, border-s-, border-e-) instead of physical left/right classes.",
        },
        {
          selector: `TemplateElement[value.raw=/${PHYSICAL_DIR_REGEX}/]`,
          message:
            "Use RTL-safe logical Tailwind utilities (ms-, me-, ps-, pe-, start-, end-, text-start, text-end, border-s-, border-e-) instead of physical left/right classes.",
        },
      ],
    },
  },
  {
    files: ["src/components/ui/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/features/**"],
              message: "src/components/ui primitives must never import from features.",
            },
          ],
        },
      ],
    },
  },
];

export default eslintConfig;
