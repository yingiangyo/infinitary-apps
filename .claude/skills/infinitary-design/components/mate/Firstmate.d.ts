/**
 * @startingPoint section="Character" subtitle="The captain's tiger; its move reflects state" viewport="700x320"
 */
export interface FirstmateProps {
  /** idle = the tiger breathes; listening = it stands a little larger with its eyes wide and two thin hexagon rings hold still round it while their light breathes slowly (pass level 0–1 to lift that light); working = it scans side to side with its eyes half closed. Moves ease from one to the next. "thinking" is a legacy alias of working. */
  state?: "idle" | "listening" | "working" | "thinking";
  /** Canvas size in px. Null state ≈ 280–320; docked ≈ 56–72. */
  size?: number;
  /** 0–1 live voice level; in this mock it only lifts how bright the listening rings' light breathes, slowly, and never moves anything (the app's rings ignore it). */
  level?: number;
  /** Accepted so existing callers keep working; the tiger and its rings hold still for a keystroke, so it does nothing. */
  kick?: number;
  style?: React.CSSProperties;
}
