"use client";
import dynamic from "next/dynamic";
import { TEXT_BODY, BG_PILL, TEXT_MUTED } from "@/lib/theme";

const RouteMapInner = dynamic(() => import("../RouteMapInner"), { ssr: false });

export default function WeatherPanel({ waypoints, radarTileUrl, radarUnavailable, originTrend, destTrend, originLabel, destLabel }) {
  const sentences = [];
  if (originTrend) sentences.push(`${originLabel}: ${originTrend}`);
  if (destTrend) sentences.push(`${destLabel}: ${destTrend}`);

  return (
    <div>
      {waypoints && waypoints.length >= 2 ? (
        <div style={{ marginBottom: 14 }}>
          <div style={{ height: 150, borderRadius: 12, overflow: "hidden" }}>
            <RouteMapInner waypoints={waypoints} overlay="radar" radarTileUrl={radarTileUrl} />
          </div>
          {radarUnavailable && <div style={{ fontSize: 12, color: TEXT_MUTED, marginTop: 6 }}>Live radar imagery couldn't be loaded right now.</div>}
        </div>
      ) : (
        <div style={{ height: 150, borderRadius: 12, background: BG_PILL, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14, fontSize: 12, color: TEXT_MUTED }}>
          Radar map unavailable
        </div>
      )}
      <div style={{ fontSize: 13, lineHeight: 1.6, color: TEXT_BODY }}>
        {sentences.length > 0
          ? sentences.join(" ")
          : "No significant weather trend detected along the route right now — check back closer to departure for the latest forecast."}
      </div>
    </div>
  );
}
