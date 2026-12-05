import type React from "react";

export type ChipTone = "neutral" | "accent" | "ok" | "warn" | "danger" | "outline";

export type ChipProps = {
  /** A span by default; a button when pressing it does something. */
  as?: "span" | "button" | "div";
  /** Where the color comes from: the tones a Badge has. A hairline outline by default. */
  tone?: ChipTone;
  /** `sm` is the 24px control height, `md` the 32px one. */
  size?: "sm" | "md";
  /** The chosen one of a set: the accent tone, whatever tone it had. */
  selected?: boolean;
  /** Uppercase and tracked, as a status mark reads. */
  caps?: boolean;
  /** Render in Geist Mono - for data-shaped labels. */
  mono?: boolean;
  /** Leading status dot in the tone color. */
  dot?: boolean;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** The chip itself, when it is a button a popover hangs from. */
  ref?: React.Ref<HTMLButtonElement> | React.Ref<HTMLSpanElement>;
} & Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "className" | "style" | "color"
>;

/**
 * The one chip: a short mark or a small choice at a control height, square
 * like every edge, in a Badge tone (design/components.css owns the look, so
 * a panel frame paints it as the window does). A tag a stylesheet already
 * names (a pill in a menu, a chip in a lane) wears it through `className`
 * for its place; the shape, padding, color and states are never copied.
 */
export function Chip({
  as = "span",
  tone = "outline",
  size = "sm",
  selected,
  caps,
  mono,
  dot,
  children,
  className,
  style,
  ref,
  ...rest
}: ChipProps) {
  const Tag = as as "button";
  const props = as === "button" ? { type: "button" as const } : {};
  return (
    <Tag
      {...props}
      {...rest}
      ref={ref as React.Ref<never>}
      data-chip=""
      data-tone={tone}
      data-size={size}
      data-selected={selected ? "" : undefined}
      data-caps={caps ? "" : undefined}
      data-mono={mono ? "" : undefined}
      className={className}
      style={style}
    >
      {dot && <span data-chip-dot="" aria-hidden="true" />}
      {children}
    </Tag>
  );
}
