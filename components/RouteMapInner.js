"use client";
import { useMemo } from "react";
import { MapContainer, TileLayer, Polyline, CircleMarker, Tooltip, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { ACCENT } from "@/lib/theme";

export default function RouteMapInner({ waypoints, overlay, radarTileUrl, turbSegments, pireps }) {
  const bounds = useMemo(() => waypoints.map((w) => [w.lat, w.lon]), [waypoints]);
  const positions = bounds;

  return (
    <MapContainer
      bounds={bounds}
      boundsOptions={{ padding: [24, 24] }}
      style={{ height: 260, width: "100%", borderRadius: 12 }}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {overlay === "radar" && radarTileUrl && <TileLayer url={radarTileUrl} opacity={0.55} />}

      {overlay === "turbulence" && turbSegments && turbSegments.length > 0 ? (
        turbSegments.map((seg, i) => (
          <Polyline
            key={i}
            positions={[
              [waypoints[i].lat, waypoints[i].lon],
              [waypoints[i + 1].lat, waypoints[i + 1].lon],
            ]}
            pathOptions={{ color: seg.color, weight: 5 }}
          />
        ))
      ) : (
        <Polyline positions={positions} pathOptions={{ color: ACCENT, weight: 3 }} />
      )}

      {waypoints.map((w) => (
        <CircleMarker
          key={w.code}
          center={[w.lat, w.lon]}
          radius={5}
          pathOptions={{ color: ACCENT, fillColor: "white", fillOpacity: 1, weight: 2 }}
        >
          <Tooltip direction="top" offset={[0, -4]}>
            {w.code} · {w.distMi.toLocaleString()} mi
          </Tooltip>
        </CircleMarker>
      ))}

      {overlay === "reports" &&
        (pireps || []).map((p, i) => (
          <CircleMarker
            key={i}
            center={[p.lat, p.lon]}
            radius={6}
            pathOptions={{ color: "oklch(0.5 0.15 258)", fillColor: "oklch(0.6 0.15 258)", fillOpacity: 0.9, weight: 2 }}
          >
            <Popup>
              <div style={{ fontSize: 12 }}>
                {p.aircraftType ? <strong>{p.aircraftType}</strong> : "Pilot report"}
                {p.altitudeFt ? ` · ${p.altitudeFt.toLocaleString()} ft` : ""}
                <br />
                {p.report || "No details"}
              </div>
            </Popup>
          </CircleMarker>
        ))}
    </MapContainer>
  );
}
