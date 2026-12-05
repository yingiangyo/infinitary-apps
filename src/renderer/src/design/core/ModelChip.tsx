/**
 * The model a container's top row names: plain mono text in the head's one
 * quiet meta line, never a second badge. It is never truncated and never
 * pushed out of view: it keeps its width while the flexible neighbor beside
 * it (the key, the meta line) takes `min-width: 0` and the ellipsis. A name
 * longer than the room its row gives it (`maxWidth`, a share of that row)
 * wraps inside itself rather than being cut or pushing past the row's edge.
 * `lead` puts the line's separator before it when something precedes it.
 */
export function ModelChip({
  label,
  lead = false,
  maxWidth = "100%",
}: {
  label: string;
  lead?: boolean;
  maxWidth?: string;
}) {
  return (
    <span
      data-model-chip=""
      style={{
        display: "inline-flex",
        flexShrink: 0,
        minWidth: 0,
        maxWidth,
        color: "var(--fg-3)",
        overflowWrap: "anywhere",
      }}
    >
      {lead ? `· ${label}` : label}
    </span>
  );
}
