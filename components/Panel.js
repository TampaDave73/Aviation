"use client";
import { BORDER, TEXT_MUTED } from "@/lib/theme";

export default function Panel({ id, title, summary, open, onToggle, onDragStart, onDragOver, onDrop, children }) {
  return (
    <section
      draggable
      onDragStart={() => onDragStart(id)}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver?.(e);
      }}
      onDrop={(e) => {
        e.preventDefault();
        onDrop(id);
      }}
      style={{
        background: "white",
        border: `1px solid ${BORDER}`,
        borderRadius: 16,
        padding: 20,
        alignSelf: "start",
        cursor: "grab",
      }}
    >
      <div onClick={() => onToggle(id)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, cursor: "pointer" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <div style={{ fontSize: 14, color: "oklch(0.75 0.005 250)", letterSpacing: 2, lineHeight: 1 }}>&#8942;&#8942;</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{title}</div>
            <div style={{ fontSize: 13, color: TEXT_MUTED, marginTop: 2 }}>{summary}</div>
          </div>
        </div>
        <div style={{ fontSize: 14, color: TEXT_MUTED, transform: open ? "rotate(180deg)" : "rotate(0deg)", flexShrink: 0 }}>&#9660;</div>
      </div>

      {open && <div style={{ marginTop: 16 }}>{children}</div>}
    </section>
  );
}
