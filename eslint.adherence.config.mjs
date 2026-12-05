// Runs the design skill's adherence config against renderer code
// (docs/architecture.md §17, delivery discipline). The skill file is the
// single source of truth: it is loaded verbatim; only the `x-omelette`
// tooling-metadata block (not part of the eslintrc schema) is stripped.
// The numeric-pixel rule below extends it for what the skill's string-literal
// selectors miss: `padding: 6` in a style object. Stylesheets and unknown
// custom properties are checked by scripts/lint-adherence-css.ts.
// oxlint cannot execute this config - its load-bearing rules
// (no-restricted-syntax AST selectors, react/forbid-elements) are
// ESLint-only - so ESLint interprets it via FlatCompat.
import { readFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";
import tsParser from "@typescript-eslint/parser";

const here = dirname(fileURLToPath(import.meta.url));
const skillConfig = JSON.parse(
  readFileSync(`${here}/.claude/skills/infinitary-design/_adherence.oxlintrc.json`, "utf8"),
);
delete skillConfig["x-omelette"];

const compat = new FlatCompat({ baseDirectory: here });

const LENGTH_KEYS = [
  "padding",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "paddingBlock",
  "paddingInline",
  "margin",
  "marginTop",
  "marginRight",
  "marginBottom",
  "marginLeft",
  "marginBlock",
  "marginInline",
  "marginInlineStart",
  "marginInlineEnd",
  "gap",
  "rowGap",
  "columnGap",
  "top",
  "right",
  "bottom",
  "left",
  "inset",
  "fontSize",
  "borderRadius",
  "letterSpacing",
].join("|");
// A raw length past the 1px and 2px hairlines: a number from 3 up.
const RAW_LENGTH = `Property[key.name=/^(${LENGTH_KEYS})$/] > Literal[raw=/^([3-9]|[1-9][0-9]+)(\\.[0-9]+)?$/]`;

export default [
  ...compat.config(skillConfig).map((config) => ({
    ...config,
    files: ["src/renderer/**/*.ts", "src/renderer/**/*.tsx"],
  })),
  {
    files: ["src/renderer/**/*.ts", "src/renderer/**/*.tsx"],
    ignores: ["**/*.test.ts", "**/*.test.tsx", "src/renderer/src/character/**"],
    rules: {
      // A rule's second block replaces its first, so the skill's selectors ride along.
      "no-restricted-syntax": [
        "warn",
        ...skillConfig.rules["no-restricted-syntax"].slice(1),
        {
          selector: `JSXAttribute[name.name='style'] ${RAW_LENGTH}`,
          message: "Raw numeric px value in a style prop - use a design-system token via var().",
        },
        {
          selector: `VariableDeclarator[id.typeAnnotation.typeAnnotation.typeName.right.name='CSSProperties'] ${RAW_LENGTH}`,
          message: "Raw numeric px value in a style object - use a design-system token via var().",
        },
      ],
    },
  },
  {
    files: ["src/renderer/**/*.ts", "src/renderer/**/*.tsx"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
  },
];
