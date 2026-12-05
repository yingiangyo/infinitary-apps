import type React from "react";
import { Chip, type ChipTone } from "./Chip";

export type BadgeTone = ChipTone;

export type BadgeProps = {
  tone?: BadgeTone;
  /** Render in Geist Mono - for data-shaped labels. */
  mono?: boolean;
  /** Leading status dot in the tone color. */
  dot?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
};

/** A status mark: a Chip set in capitals. */
export function Badge({ tone = "neutral", mono, dot, children, style }: BadgeProps) {
  return (
    <Chip caps tone={tone} mono={mono} dot={dot} style={style}>
      {children}
    </Chip>
  );
}
