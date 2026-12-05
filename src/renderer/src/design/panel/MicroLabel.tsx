import type React from "react";

export type MicroLabelProps = {
  children?: React.ReactNode;
  /** The tag the label is: a span by default, a div or a heading where the page needs one. */
  as?: "span" | "div" | "h3" | "dt" | "legend" | "label";
  /** Quiet (tertiary) by default; plain (secondary) for a label that is the only text in its bar; accent for a mark. */
  tone?: "quiet" | "plain" | "accent";
  /** A count beside the label, rendered in dim mono (data is always mono). */
  count?: number | string;
  className?: string;
  style?: React.CSSProperties;
} & Omit<React.HTMLAttributes<HTMLElement>, "children" | "className" | "style"> & {
    htmlFor?: string;
  };

/**
 * The uppercase tracked micro label (design skill, CONTENT FUNDAMENTALS:
 * `CREW`, `QUOTA`, `ON PACE`), as the now panel's group headers paint it:
 * 11px, weight 500, +0.09em, tertiary. It is how a panel or a settings
 * section names a region without giving it a heading. The look is one
 * `[data-micro-label]` rule in design/styles.css, so a stylesheet's own
 * element whose tag or class is load-bearing (a task fact's `.label`) wears
 * it by carrying the attribute instead of a copy of the declarations.
 */
export function MicroLabel({
  children,
  as: Tag = "span",
  tone = "quiet",
  count,
  className,
  style,
  ...rest
}: MicroLabelProps) {
  return (
    <Tag
      {...rest}
      data-micro-label=""
      data-tone={tone === "quiet" ? undefined : tone}
      className={className}
      style={style}
    >
      {children}
      {count !== undefined && <span data-micro-count="">{count}</span>}
    </Tag>
  );
}
