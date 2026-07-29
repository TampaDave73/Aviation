"use client";
import { TEXT_BODY, BG_SUBTLE, TEXT_MUTED } from "@/lib/theme";

function describeStatus(status) {
  if (!status) return null;
  if (!status.available) return "current delay status couldn't be loaded";
  if (status.status?.type) {
    const reason = status.status.reason ? ` (${status.status.reason.toLowerCase()})` : "";
    const avg = status.status.avgDelayMin ? `, average delay ~${status.status.avgDelayMin} min` : "";
    return `${status.status.type}${reason}${avg}`;
  }
  return "no delays or ground stops reported";
}

export default function AirportPanel({ origin, destination, terminalOrigin, gateOrigin, terminalDestination, gateDestination, statusByIata }) {
  const rows = [
    { airport: origin, terminal: terminalOrigin, gate: gateOrigin, kind: "Departures" },
    { airport: destination, terminal: terminalDestination, gate: gateDestination, kind: "Arrivals" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {rows.map((row, i) => {
        const status = row.airport?.iata ? statusByIata?.[row.airport.iata] : null;
        const statusText = describeStatus(status);
        return (
          <div key={i} style={{ padding: 12, background: BG_SUBTLE, borderRadius: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
              {row.airport?.name || "Unknown airport"} · {row.airport?.iata || "—"}
            </div>
            <div style={{ fontSize: 13, color: TEXT_BODY, lineHeight: 1.7 }}>
              {row.terminal ? `Terminal ${row.terminal}` : "Terminal —"}
              {row.gate ? `, Gate ${row.gate}` : ""} · {row.kind.toLowerCase()} — {statusText || "status unavailable"}
            </div>
          </div>
        );
      })}
    </div>
  );
}
