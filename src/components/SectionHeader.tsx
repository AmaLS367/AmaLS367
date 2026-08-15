interface SectionHeaderProps {
  title: string;
  label?: string;
}

export function SectionHeader({ title, label }: SectionHeaderProps) {
  return (
    <div className="font-mono" style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", color: "var(--c1)", marginBottom: "8px" }}>
      <span style={{ color: "var(--tx-faint)" }}>┌─[</span>
      <span>{title}</span>
      <span style={{ color: "var(--tx-faint)" }}>]</span>
      <span style={{ flex: 1, height: "1px", background: "var(--line-2)" }}></span>
      {label && <span style={{ color: "var(--tx-faint)" }}>{label}</span>}
    </div>
  );
}
