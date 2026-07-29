"use client";
import { TEXT_BODY, TEXT_MUTED } from "@/lib/theme";

export default function MetarPanel({ airports }) {
  if (!airports || airports.length === 0) {
    return <div style={{ fontSize: 13, color: TEXT_MUTED }}>Weather data unavailable right now.</div>;
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {airports.map((a) => (
        <div key={a.icao}>
          <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em", color: TEXT_MUTED, marginBottom: 6 }}>
            {a.label}
          </div>
          <div style={{ fontSize: 13, color: TEXT_BODY, lineHeight: 1.7 }}>
            {a.available && a.plainConditions
              ? `${a.plainConditions}${a.tafTrend ? " " + a.tafTrend : ""}`
              : "Current conditions couldn't be loaded right now."}
          </div>
        </div>
      ))}
    </div>
  );
}
