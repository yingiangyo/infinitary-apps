export interface CrewmateProps {
  /** working = ember with its eyes half closed; idle = ice cyan at a lower strength with its eyes open. Rendered as a still tiger cub — the first mate's own face redrawn small. */
  status?: "working" | "idle";
  /** The slot the crewmate is served on: each stronger slot is one step bigger and carries one more stripe across its brow (low 0.86 and one stripe, medium 1 and two, high 1.14 and three, premium 1.3 and four). A crewmate whose slot is unknown is low. */
  tier?: "low" | "medium" | "high" | "premium";
  /** Canvas size in px. Default 28. Crewmates stay small — never a focal point. */
  size?: number;
  style?: React.CSSProperties;
}
