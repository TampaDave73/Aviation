"use client";
import { TEXT_MUTED, ACCENT, BG_SUBTLE, TEXT_BODY } from "@/lib/theme";

export default function NotamPanel({ notams, unavailableReason }) {
  if (unavailableReason) {
    const message =
      unavailableReason === "missing_credentials"
        ? "NOTAMs require a free FAA NOTAM API registration — add FAA_NOTAM_CLIENT_ID and FAA_NOTAM_CLIENT_SECRET to enable this panel (register at api.faa.gov)."
        : "NOTAMs couldn't be loaded right now.";
    return <div style={{ fontSize: 13, color: TEXT_MUTED, lineHeight: 1.6 }}>{message}</div>;
  }
  if (!notams || notams.length === 0) {
    return <div style={{ fontSize: 13, color: TEXT_MUTED }}>No active notices for these airports right now.</div>;
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ fontSize: 12, color: TEXT_MUTED, marginBottom: 2 }}>Official notices to pilots, translated into plain English:</div>
      {notams.map((n, i) => (
        <div key={n.id || i} style={{ padding: "10px 12px", background: BG_SUBTLE, borderRadius: 8 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: ACCENT, marginBottom: 4 }}>{n.airport}</div>
          <div style={{ fontSize: 13, color: TEXT_BODY, lineHeight: 1.6 }}>{n.text}</div>
        </div>
      ))}
    </div>
  );
}
