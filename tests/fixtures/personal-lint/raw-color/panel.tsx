import { Empty, Row } from "@firstmate/ui";

export default function Panel({ store }: { store: { names?: string[] } }) {
  const names = store.names ?? [];
  if (names.length === 0) return <Empty>Nothing to show</Empty>;
  return (
    <div style={{ color: "#8999ed", borderTop: "1px solid rgba(0, 0, 0, 0.5)" }}>
      {names.map((name) => (
        <Row key={name} title={name} />
      ))}
    </div>
  );
}
