/**
 * The design system's token scale, as data.
 *
 * The tokens themselves have one home: `.claude/skills/infinitary-design/tokens/*.css`
 * (the design skill owns the rules and the CSS). Code that
 * has to REASON about a token - the personal-panel lint naming the nearest
 * token for a raw value - cannot read a stylesheet, so this table mirrors the
 * scale and `designTokens.test.ts` parses the CSS and fails the moment the two
 * drift. Nothing here is a second source of truth: it is the same numbers,
 * readable from Node.
 */

export type ColorToken = { readonly name: string; readonly dark: string; readonly light: string };
export type ScaleToken = { readonly name: string; readonly px: number };

/** Every color token that resolves to a literal color in both themes. */
export const COLOR_TOKENS: readonly ColorToken[] = [
  { name: "--bg-0", dark: "#0a0a0a", light: "#fafafa" },
  { name: "--material-tint", dark: "rgba(10, 10, 10, 1)", light: "rgba(250, 250, 250, 1)" },
  { name: "--bg-1", dark: "#141414", light: "#f2f2f2" },
  { name: "--bg-2", dark: "#1a1a1a", light: "#ffffff" },
  { name: "--bg-3", dark: "#232323", light: "#ebebeb" },
  { name: "--line-1", dark: "rgba(255, 255, 255, 0.1)", light: "rgba(0, 0, 0, 0.08)" },
  { name: "--line-2", dark: "rgba(255, 255, 255, 0.24)", light: "rgba(0, 0, 0, 0.21)" },
  { name: "--fg-1", dark: "#ededed", light: "#171717" },
  { name: "--fg-2", dark: "#a1a1a1", light: "#4d4d4d" },
  { name: "--fg-3", dark: "#8f8f8f", light: "#666666" },
  { name: "--accent", dark: "#8798ec", light: "#2e5ed3" },
  { name: "--accent-strong", dark: "#a1b2fe", light: "#2348a1" },
  { name: "--accent-dim", dark: "rgba(135, 152, 236, 0.14)", light: "rgba(46, 94, 211, 0.07)" },
  { name: "--accent-glow", dark: "rgba(135, 152, 236, 0.16)", light: "rgba(46, 94, 211, 0.12)" },
  { name: "--on-accent", dark: "#0a0a0a", light: "#ffffff" },
  { name: "--ok", dark: "#8798ec", light: "#2e5ed3" },
  { name: "--ok-dim", dark: "rgba(135, 152, 236, 0.14)", light: "rgba(46, 94, 211, 0.07)" },
  { name: "--hot", dark: "#fb923c", light: "#a54b00" },
  { name: "--hot-dim", dark: "rgba(251, 146, 60, 0.12)", light: "rgba(165, 75, 0, 0.07)" },
  { name: "--hot-glow", dark: "rgba(251, 146, 60, 0.16)", light: "rgba(165, 75, 0, 0.12)" },
  { name: "--warn", dark: "#fb923c", light: "#a54b00" },
  { name: "--warn-dim", dark: "rgba(251, 146, 60, 0.12)", light: "rgba(165, 75, 0, 0.07)" },
  { name: "--danger", dark: "#ff6369", light: "#c8102e" },
  { name: "--danger-dim", dark: "rgba(255, 99, 105, 0.12)", light: "rgba(200, 16, 46, 0.07)" },
  { name: "--captain", dark: "#dd8acb", light: "#943b84" },
  { name: "--captain-dim", dark: "rgba(221, 138, 203, 0.14)", light: "rgba(148, 59, 132, 0.08)" },
  { name: "--idle", dark: "#777a82", light: "#777a82" },
  { name: "--slot-premium", dark: "#ff6369", light: "#c8102e" },
  { name: "--slot-high", dark: "#fb923c", light: "#a54b00" },
  { name: "--slot-medium", dark: "#8798ec", light: "#2e5ed3" },
  { name: "--slot-low", dark: "#9498a0", light: "#6e7279" },
  { name: "--wire-accent", dark: "#ededed", light: "#171717" },
  { name: "--wire-hot", dark: "#fb923c", light: "#c2410c" },
  { name: "--wire-dim", dark: "#434343", light: "#c1c1c1" },
];

export const TEXT_SIZE_TOKENS: readonly ScaleToken[] = [
  { name: "--text-xs", px: 11 },
  { name: "--text-sm", px: 13 },
  { name: "--text-base", px: 14 },
  { name: "--text-md", px: 16 },
  { name: "--text-lg", px: 20 },
  { name: "--text-num", px: 24 },
  { name: "--text-xl", px: 28 },
  { name: "--text-display", px: 44 },
];

export const SPACE_TOKENS: readonly ScaleToken[] = [
  { name: "--space-1", px: 4 },
  { name: "--space-2", px: 8 },
  { name: "--space-3", px: 12 },
  { name: "--space-4", px: 16 },
  { name: "--space-5", px: 24 },
  { name: "--space-6", px: 32 },
  { name: "--space-7", px: 48 },
  { name: "--space-8", px: 64 },
  { name: "--space-9", px: 96 },
];

export const RADIUS_TOKENS: readonly ScaleToken[] = [
  { name: "--radius-xs", px: 0 },
  { name: "--radius-s", px: 0 },
  { name: "--radius-m", px: 0 },
  { name: "--radius-l", px: 0 },
  { name: "--radius-pill", px: 999 },
  { name: "--radius-bar", px: 0 },
];

/** The shadow scale, by the blur radius that separates its rungs. */
export const SHADOW_TOKENS: readonly ScaleToken[] = [
  { name: "--shadow-rest", px: 3 },
  { name: "--shadow-lifted", px: 10 },
  { name: "--shadow-overlay", px: 32 },
];

/**
 * The accent family. "One accent per panel" counts these: a panel that lights
 * two different families is lighting two things at once (design skill, VISUAL
 * FOUNDATIONS). `--ok` is the same blue as `--accent` but says state, so
 * it is counted with the state colors, not here.
 */
export const ACCENT_TOKENS: readonly string[] = [
  "--accent",
  "--accent-strong",
  "--accent-dim",
  "--accent-glow",
  "--hot",
  "--hot-dim",
  "--hot-glow",
  "--captain",
  "--captain-dim",
];

/** The accent family a token belongs to, for the one-accent count. */
export function accentFamilyOf(token: string): string | undefined {
  if (token.startsWith("--accent")) return "accent";
  if (token.startsWith("--hot")) return "hot";
  if (token.startsWith("--captain")) return "captain";
  return undefined;
}

type Rgb = { r: number; g: number; b: number };

/** `#abc`, `#aabbcc`, `#aabbccdd`, `rgb(...)`, `rgba(...)` - else undefined. */
export function parseColor(value: string): Rgb | undefined {
  const text = value.trim();
  const hex = /^#([0-9a-f]{3,8})$/i.exec(text);
  if (hex?.[1]) {
    const digits = hex[1];
    const expand = (part: string) => Number.parseInt(part.repeat(2 / part.length), 16);
    if (digits.length === 3 || digits.length === 4) {
      return {
        r: expand(digits[0] as string),
        g: expand(digits[1] as string),
        b: expand(digits[2] as string),
      };
    }
    if (digits.length === 6 || digits.length === 8) {
      return {
        r: Number.parseInt(digits.slice(0, 2), 16),
        g: Number.parseInt(digits.slice(2, 4), 16),
        b: Number.parseInt(digits.slice(4, 6), 16),
      };
    }
    return undefined;
  }
  const rgb = /^rgba?\(([^)]+)\)$/i.exec(text);
  if (!rgb?.[1]) return undefined;
  const parts = rgb[1]
    .split(/[\s,/]+/)
    .filter(Boolean)
    .map(Number);
  const [r, g, b] = parts;
  if (r === undefined || g === undefined || b === undefined) return undefined;
  if ([r, g, b].some(Number.isNaN)) return undefined;
  return { r, g, b };
}

/**
 * The token whose color sits closest to a raw one, in either theme. Plain
 * RGB distance: the lint only has to name a candidate the author recognises,
 * never to prove a perceptual match.
 */
export function nearestColorToken(value: string): string | undefined {
  const target = parseColor(value);
  if (!target) return undefined;
  let best: { name: string; distance: number } | undefined;
  for (const token of COLOR_TOKENS) {
    for (const themed of [token.dark, token.light]) {
      const candidate = parseColor(themed);
      if (!candidate) continue;
      const distance =
        (candidate.r - target.r) ** 2 +
        (candidate.g - target.g) ** 2 +
        (candidate.b - target.b) ** 2;
      if (!best || distance < best.distance) best = { name: token.name, distance };
    }
  }
  return best?.name;
}

/** The rung nearest a raw size; a size halfway between two rungs takes the later one. */
function nearestOnScale(scale: readonly ScaleToken[], px: number): string {
  let best = scale[0] as ScaleToken;
  for (const token of scale) {
    if (Math.abs(token.px - px) <= Math.abs(best.px - px)) best = token;
  }
  return best.name;
}

export function nearestTextSizeToken(px: number): string {
  return nearestOnScale(TEXT_SIZE_TOKENS, px);
}

/** The square rungs share one value, so a raw corner takes `--radius-m`, the one that names a control's corner. */
export function nearestRadiusToken(px: number): string {
  const nearest = nearestOnScale(RADIUS_TOKENS, px);
  return RADIUS_TOKENS.find((token) => token.name === nearest)?.px === 0 ? "--radius-m" : nearest;
}

export function nearestSpaceToken(px: number): string {
  return nearestOnScale(SPACE_TOKENS, px);
}

/** A raw box-shadow's nearest rung, keyed on its largest blur radius. */
export function nearestShadowToken(value: string): string {
  const blurs = [...value.matchAll(/(-?\d+(?:\.\d+)?)px/g)].map((match) => Number(match[1]));
  const blur = blurs.length > 0 ? Math.max(...blurs.map(Math.abs)) : 0;
  return nearestOnScale(SHADOW_TOKENS, blur);
}

export function isRadiusOnScale(px: number): boolean {
  return RADIUS_TOKENS.some((token) => token.px === px);
}
