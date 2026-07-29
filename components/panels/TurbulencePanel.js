"use client";
import { TEXT_BODY, BG_SUBTLE, TEXT_MUTED } from "@/lib/theme";

export default function TurbulencePanel({ segments, unavailable }) {
  if (unavailable || !segments || segments.length === 0) {
    return (
      <div style={{ fontSize: 13, lineHeight: 1.6, color: TEXT_BODY }}>
        Live turbulence forecast couldn't be loaded right now. NOAA's Aviation Weather Center publishes
        graphical AIRMET turbulence guidance every few hours — check back closer to departure.
      </div>
    );
  }

  const worst = segments.reduce((max, s) => {
    const rank = { Smooth: 0, "Light chop": 1, Moderate: 2, Severe: 3 }[s.level] ?? 0;
    return rank > max.rank ? { rank, seg: s } : max;
  }, { rank: -1, seg: null }).seg;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {segments.map((seg, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 12px", background: BG_SUBTLE, borderRadius: 8 }}>
          <div style={{ fontSize: 13 }}>{seg.segment}</div>
          <div style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 100, color: seg.color, background: seg.bg }}>{seg.level}</div>
        </div>
      ))}
      <div style={{ fontSize: 13, lineHeight: 1.6, color: TEXT_BODY, marginTop: 8 }}>
        {worst && worst.level !== "Smooth"
          ? `Expect some ${worst.level.toLowerCase()} near ${worst.segment} — the seatbelt sign may come on briefly. No official turbulence warnings are otherwise active for this route.`
          : "No official turbulence warnings are active for this route right now — forecast conditions are smooth along the way."}
      </div>
    </div>
  );
}
