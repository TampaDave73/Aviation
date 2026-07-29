"use client";
import dynamic from "next/dynamic";
import { ACCENT, TAB_INACTIVE, BORDER, BG_PILL, TEXT_MUTED } from "@/lib/theme";

const RouteMapInner = dynamic(() => import("./RouteMapInner"), {
  ssr: false,
  loading: () => (
    <div style={{ height: 260, borderRadius: 12, background: BG_PILL, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: TEXT_MUTED }}>
      Loading map…
    </div>
  ),
});

const toggleStyle = (active) => ({
  border: "none",
  background: active ? "white" : "transparent",
  color: active ? ACCENT : TAB_INACTIVE,
  fontWeight: 600,
  fontSize: 12,
  padding: "6px 12px",
  borderRadius: 6,
  cursor: "pointer",
});

export default function RouteMap({ waypoints, overlay, onOverlayChange, radarTileUrl, radarUnavailable, turbSegments, turbUnavailable, pireps, pirepsUnavailable }) {
  return (
    <section style={{ background: "white", border: `1px solid ${BORDER}`, borderRadius: 16, padding: 20, marginBottom: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
        <div style={{ fontSize: 16, fontWeight: 700 }}>Route map</div>
        <div style={{ display: "flex", background: BG_PILL, borderRadius: 8, padding: 3, gap: 2 }}>
          <button onClick={() => onOverlayChange("radar")} style={toggleStyle(overlay === "radar")}>
            Radar
          </button>
          <button onClick={() => onOverlayChange("turbulence")} style={toggleStyle(overlay === "turbulence")}>
            Turbulence
          </button>
          <button onClick={() => onOverlayChange("reports")} style={toggleStyle(overlay === "reports")}>
            Pilot reports
          </button>
        </div>
      </div>

      {waypoints && waypoints.length >= 2 ? (
        <>
          <div style={{ marginBottom: 14 }}>
            <RouteMapInner waypoints={waypoints} overlay={overlay} radarTileUrl={radarTileUrl} turbSegments={turbSegments} pireps={pireps} />
          </div>
          {overlay === "radar" && radarUnavailable && <Note>Live radar imagery couldn't be loaded right now.</Note>}
          {overlay === "turbulence" && turbUnavailable && <Note>Live turbulence forecast couldn't be loaded — showing the direct route only.</Note>}
          {overlay === "reports" && pirepsUnavailable && <Note>No recent pilot reports could be loaded for this route.</Note>}
        </>
      ) : (
        <div style={{ height: 260, borderRadius: 12, background: BG_PILL, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: TEXT_MUTED, marginBottom: 14 }}>
          Route map unavailable — airport coordinates couldn't be resolved.
        </div>
      )}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {(waypoints || []).map((wp) => (
          <div key={wp.code} style={{ fontSize: 12, fontWeight: 600, background: BG_PILL, padding: "6px 10px", borderRadius: 100 }}>
            {wp.code} <span style={{ fontWeight: 400, color: TEXT_MUTED }}>{wp.distMi?.toLocaleString()} mi</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Note({ children }) {
  return <div style={{ fontSize: 12, color: TEXT_MUTED, marginBottom: 14 }}>{children}</div>;
}
