"use client";
import { TEXT_MUTED } from "@/lib/theme";

export default function OtpPanel({ history, unavailable }) {
  if (unavailable || !history || history.length === 0) {
    return <div style={{ fontSize: 13, color: TEXT_MUTED }}>On-time performance history unavailable right now.</div>;
  }
  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 110, marginBottom: 10 }}>
        {history.map((d, i) => (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%", justifyContent: "flex-end" }}>
            <div style={{ width: "100%", maxWidth: 26, height: d.barHeight, background: d.color, borderRadius: "4px 4px 0 0" }} />
            <div style={{ fontSize: 10, color: "oklch(0.55 0.01 250)" }}>{d.label}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 16, fontSize: 12, color: TEXT_MUTED }}>
        <Legend color="oklch(0.62 0.15 150)" label="On time" />
        <Legend color="oklch(0.75 0.15 75)" label="Delayed" />
        <Legend color="oklch(0.58 0.19 25)" label="Cancelled" />
      </div>
    </div>
  );
}

function Legend({ color, label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div style={{ width: 8, height: 8, borderRadius: 2, background: color }} />
      {label}
    </div>
  );
}
