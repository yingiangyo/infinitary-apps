import type React from "react";

export type EmptyProps = {
  /** One calm sentence saying what would be here. Sentence case, no period needed. */
  children?: React.ReactNode;
  /** A line above the sentence, for a section that is the whole page: what is missing. */
  title?: React.ReactNode;
  /** A paragraph by default; a div where the sentence is several. */
  as?: "p" | "div";
  /** Centered in a page that has nothing else; start-aligned inside a list. */
  align?: "start" | "center";
  className?: string;
  style?: React.CSSProperties;
} & Omit<React.HTMLAttributes<HTMLElement>, "children" | "className" | "style" | "title">;

/**
 * A list's empty state: one quiet line, never a box, an illustration or an
 * exclamation (design skill: calm, low-ceremony, emptiness is a feature). A
 * panel whose whole content would be empty says nothing at all - visibility
 * is data, and the host renders no chrome for a panel with nothing to show.
 * This line is for a SECTION that is empty inside a panel that is not.
 */
export function Empty({
  children,
  title,
  as: Tag = "p",
  align = "start",
  className,
  style,
  ...rest
}: EmptyProps) {
  return (
    <Tag
      {...rest}
      data-empty=""
      className={className}
      style={{
        margin: 0,
        padding: "var(--space-2)",
        fontSize: "var(--text-sm)",
        lineHeight: "var(--leading-body)",
        color: "var(--fg-3)",
        textAlign: align === "center" ? "center" : undefined,
        ...style,
      }}
    >
      {title !== undefined && (
        <span
          data-empty-title=""
          style={{
            display: "block",
            marginBottom: "var(--space-2)",
            fontSize: "var(--text-base)",
            fontWeight: "var(--weight-medium)",
            color: "var(--fg-1)",
          }}
        >
          {title}
        </span>
      )}
      {children}
    </Tag>
  );
}
