"use client";
import dynamic from "next/dynamic";
import { TEXT_BODY, BG_PILL, TEXT_MUTED } from "@/lib/theme";

const MapContainer = dynamic(() => import("react-leaflet").then((m) => m.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then((m) => m.TileLayer), { ssr: false });
const CircleMarker = dynamic(() => import("react-leaflet").then((m) => m.CircleMarker), { ssr: false });
const Tooltip = dynamic(() => import("react-leaflet").then((m) => m.Tooltip), { ssr: false });

export default function ProgressPanel({ lastPosition, progressPercent }) {
  if (!lastPosition) {
    return (
      <div>
        <div style={{ height: 150, borderRadius: 12, background: BG_PILL, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
          <div style={{ fontSize: 12, color: TEXT_MUTED }}>Not airborne yet</div>
        </div>
        <div style={{ fontSize: 13, color: TEXT_BODY, lineHeight: 1.7 }}>
          This flight hasn't departed yet. Live tracking — altitude, ground speed, and map position — will
          appear here automatically once the aircraft is airborne.
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 14 }}>
        <MapContainer center={[lastPosition.lat, lastPosition.lon]} zoom={6} style={{ height: 150, borderRadius: 12 }} scrollWheelZoom={false} dragging={false} zoomControl={false}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <CircleMarker center={[lastPosition.lat, lastPosition.lon]} radius={7} pathOptions={{ color: "oklch(0.52 0.19 258)", fillColor: "oklch(0.6 0.19 258)", fillOpacity: 1 }}>
            <Tooltip permanent direction="top">
              {Math.round(lastPosition.altitudeFt || 0).toLocaleString()} ft · {Math.round(lastPosition.groundspeedKt || 0)} kt
            </Tooltip>
          </CircleMarker>
        </MapContainer>
      </div>
      <div style={{ fontSize: 13, color: TEXT_BODY, lineHeight: 1.7 }}>
        {progressPercent != null ? `${progressPercent}% of the way there. ` : ""}
        Altitude {Math.round(lastPosition.altitudeFt || 0).toLocaleString()} ft, ground speed{" "}
        {Math.round(lastPosition.groundspeedKt || 0)} kt, heading {Math.round(lastPosition.heading || 0)}°.
      </div>
    </div>
  );
}
