export const UNKNOWN_PROPERTY_RULE = "design-unknown-custom-property";
export const OFF_TOKEN_RULE = "design-off-token";

export type DesignDiagnostic = { file: string; line: number; column: number; message: string };

/**
 * The design skill's adherence rules for what ESLint cannot read: the `.css`
 * files, and the names inside `var(...)` anywhere in the renderer (design
 * skill `readme.md`, "Tokens"; docs/testing.md, "The design adherence lint").
 *
 * A custom property is known when some file declares it: a stylesheet
 * (`--name:`) or a script that writes it (`"--name"` in a style object,
 * `setProperty`). `var(--name)` of a name nothing declares resolves to
 * nothing, which is how `--radius-sm` once drew a square corner, so it is an
 * error. A raw value where a token stands for it - a pixel off the spacing
 * scale, a literal z-index, weight, line height or shadow - is counted and
 * warned, because the renderer still holds hundreds the lint found when it
 * was written.
 */
const DECLARED = /(?<!var\()(--[a-zA-Z][\w-]*)/g;
const USED = /var\(\s*(--[a-zA-Z][\w-]*)/g;

export function declaredProperties(texts: readonly string[]): Set<string> {
  const names = new Set<string>();
  for (const text of texts) for (const match of text.matchAll(DECLARED)) names.add(match[1] ?? "");
  return names;
}

/** The source with each comment's characters blanked, so lines and columns stay put. */
function withoutComments(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "));
}

function position(text: string, index: number): { line: number; column: number } {
  const before = text.slice(0, index);
  const line = before.split("\n").length;
  return { line, column: index - before.lastIndexOf("\n") };
}

export function lintUnknownProperties(
  sources: readonly { file: string; text: string }[],
  declared: ReadonlySet<string>,
): DesignDiagnostic[] {
  const found: DesignDiagnostic[] = [];
  for (const { file, text } of sources) {
    const code = file.endsWith(".css") ? withoutComments(text) : text;
    for (const match of code.matchAll(USED)) {
      const name = match[1] ?? "";
      if (declared.has(name)) continue;
      found.push({
        file,
        ...position(code, match.index ?? 0),
        message: `var(${name}) names a custom property nothing declares; use a token the design skill defines.`,
      });
    }
  }
  return found;
}

const SPACING = /^(padding|margin|gap|row-gap|column-gap|top|right|bottom|left|inset)(-[a-z-]+)?$/;

/** Each raw `Npx` outside a `var(...)` in a value, past the 1px and 2px hairlines. */
function rawPixels(value: string): string[] {
  const outside = value.replace(/var\([^)]*\)/g, " ");
  return [...outside.matchAll(/(?<![\w.])(\d*\.?\d+)px\b/g)]
    .map((match) => match[0])
    .filter((pixels) => Number.parseFloat(pixels) > 2);
}

function offToken(property: string, value: string): string | null {
  const text = value.trim();
  if (text === "" || /^(inherit|initial|unset|none|auto|normal|0)$/.test(text)) return null;
  if (SPACING.test(property) && rawPixels(text).length > 0)
    return `${property}: ${rawPixels(text).join(" ")} is a raw pixel value; use a --space-* token.`;
  if (property === "font-size" && rawPixels(text).length > 0)
    return `font-size: ${text} is a raw size; use a --text-* token.`;
  if (property === "border-radius" && rawPixels(text).length > 0)
    return `border-radius: ${text} is a raw corner; use a --radius-* token.`;
  if (property === "z-index" && /^-?\d+$/.test(text))
    return `z-index: ${text} is a raw level; use a --z-* rung.`;
  if (property === "font-weight" && /^\d+$/.test(text))
    return `font-weight: ${text} is a raw weight; use a --weight-* token.`;
  if (property === "line-height" && /^[\d.]+(px)?$/.test(text))
    return `line-height: ${text} is a raw line height; use a --leading-* token.`;
  if (property === "letter-spacing" && /\d/.test(text) && !text.includes("var("))
    return `letter-spacing: ${text} is a raw tracking; use a --tracking-* token.`;
  if (
    (property === "box-shadow" || property === "text-shadow") &&
    /\d/.test(text) &&
    !text.includes("var(")
  )
    return `${property}: ${text} is a raw shadow; use a --shadow-* token.`;
  return null;
}

export function lintOffTokenCss(
  sources: readonly { file: string; text: string }[],
): DesignDiagnostic[] {
  const found: DesignDiagnostic[] = [];
  for (const { file, text } of sources) {
    const code = withoutComments(text);
    for (const match of code.matchAll(/(?:^|[;{\s])([a-z-]+)\s*:\s*([^;{}]+?)\s*(?=;|\})/g)) {
      const property = match[1] ?? "";
      if (property.startsWith("--")) continue;
      const message = offToken(property, match[2] ?? "");
      if (!message) continue;
      found.push({
        file,
        ...position(code, (match.index ?? 0) + match[0].indexOf(property)),
        message,
      });
    }
  }
  return found;
}
