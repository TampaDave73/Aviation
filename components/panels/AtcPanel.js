"use client";
import { TEXT_BODY, TEXT_MUTED } from "@/lib/theme";

export default function AtcPanel({ statusByIata, origin, destination, unavailable }) {
  if (unavailable) {
    return <div style={{ fontSize: 13, color: TEXT_MUTED }}>Air traffic delay status couldn't be loaded right now.</div>;
  }

  const notices = [];
  for (const airport of [origin, destination]) {
    const s = airport?.iata ? statusByIata?.[airport.iata] : null;
    if (s?.available && s.status?.type) {
      const reason = s.status.reason ? ` — ${s.status.reason}` : "";
      notices.push(`${airport.iata}: ${s.status.type}${reason}`);
    }
  }

  return (
    <div style={{ fontSize: 13, color: TEXT_BODY, lineHeight: 1.7 }}>
      {notices.length > 0 ? (
        <>
          {notices.join(". ")}. This can change quickly with weather or high traffic volume, so it's worth
          checking again closer to departure.
        </>
      ) : (
        <>
          No air traffic slowdowns are currently reported at either airport by the FAA. This can change
          quickly with weather or high traffic volume, so it's worth checking again closer to departure.
        </>
      )}
    </div>
  );
}
