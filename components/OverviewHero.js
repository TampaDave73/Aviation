"use client";
import { RISK_COLORS, TEXT_MUTED, BORDER, BG_SUBTLE, ACCENT } from "@/lib/theme";
import { formatTime, formatTzAbbrev, formatDateLong, formatDuration, minutesBetween } from "@/lib/format";

function statusBadge(flight) {
  if (flight.cancelled) return { label: "Cancelled", color: "oklch(0.5 0.17 25)", bg: "oklch(0.95 0.05 25)" };
  if (flight.diverted) return { label: "Diverted", color: "oklch(0.5 0.17 25)", bg: "oklch(0.95 0.05 25)" };
  if ((flight.departureDelayMin || 0) >= 45) return { label: "Delayed", color: "oklch(0.5 0.17 25)", bg: "oklch(0.95 0.05 25)" };
  if ((flight.departureDelayMin || 0) >= 15) return { label: "Delayed", color: "oklch(0.5 0.13 75)", bg: "oklch(0.95 0.06 75)" };
  return { label: "On Time", color: "oklch(0.42 0.14 150)", bg: "oklch(0.95 0.04 150)" };
}

function AirportBlock({ airport, time, timezone, terminal, gate, align }) {
  return (
    <div style={{ textAlign: align }}>
      <div style={{ fontSize: 36, fontWeight: 700, letterSpacing: "-0.02em" }}>{airport?.iata || "—"}</div>
      <div style={{ fontSize: 14, color: TEXT_MUTED, marginTop: 2 }}>{airport?.name || "Unknown airport"}</div>
      <div style={{ fontSize: 22, fontWeight: 700, marginTop: 14 }}>
        {formatTime(time, timezone)}{" "}
        <span style={{ fontSize: 13, fontWeight: 500, color: TEXT_MUTED }}>{formatTzAbbrev(time, timezone)}</span>
      </div>
      <div style={{ fontSize: 13, color: TEXT_MUTED, marginTop: 2 }}>
        {terminal ? `Terminal ${terminal}` : "Terminal —"} {gate ? `· Gate ${gate}` : ""}
      </div>
    </div>
  );
}

export default function OverviewHero({ flight, date, dataMode, risk, otpPercent }) {
  const badge = statusBadge(flight);
  const durationMin = minutesBetween(flight.scheduledOut, flight.scheduledIn);
  const r = RISK_COLORS[risk?.level] || RISK_COLORS.Low;

  return (
    <section style={{ background: "white", border: `1px solid ${BORDER}`, borderRadius: 16, padding: 28, marginBottom: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16, marginBottom: 22 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div style={{ fontSize: 15, fontWeight: 700 }}>
            {flight.operator || "Unknown airline"} · {flight.ident}
          </div>
          <div style={{ fontSize: 12, fontWeight: 600, color: TEXT_MUTED }}>{formatDateLong(date)}</div>
          {dataMode === "sample" && (
            <div style={{ fontSize: 11, fontWeight: 700, color: ACCENT, background: "oklch(0.95 0.03 258)", padding: "3px 8px", borderRadius: 100 }}>
              SAMPLE DATA
            </div>
          )}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13,
            fontWeight: 700,
            color: badge.color,
            background: badge.bg,
            padding: "7px 14px",
            borderRadius: 100,
          }}
        >
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: badge.color }} />
          {badge.label}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 20, marginBottom: 22 }}>
        <AirportBlock
          airport={flight.origin}
          time={flight.estimatedOut || flight.scheduledOut}
          timezone={flight.origin?.timezone}
          terminal={flight.terminalOrigin}
          gate={flight.gateOrigin}
          align="left"
        />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "0 8px" }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: TEXT_MUTED }}>{formatDuration(durationMin)}</div>
          <div style={{ width: 120, height: 1, background: "oklch(0.85 0.008 250)", position: "relative" }}>
            <div style={{ position: "absolute", right: -1, top: -3, width: 7, height: 7, borderRadius: "50%", background: ACCENT }} />
          </div>
          <div style={{ fontSize: 12, color: TEXT_MUTED }}>{flight.distanceMi ? `${flight.distanceMi.toLocaleString()} mi` : "—"}</div>
        </div>
        <AirportBlock
          airport={flight.destination}
          time={flight.estimatedIn || flight.scheduledIn}
          timezone={flight.destination?.timezone}
          terminal={flight.terminalDestination}
          gate={flight.gateDestination}
          align="right"
        />
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", padding: 14, background: BG_SUBTLE, borderRadius: 12, marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: "0.03em", alignSelf: "center", marginRight: 4 }}>
          Aircraft
        </div>
        {flight.aircraft?.name && <Chip>{flight.aircraft.name}</Chip>}
        {flight.registration && <Chip>Tail {flight.registration}</Chip>}
        {flight.seatsTotal ? (
          <Chip>
            {flight.seatsTotal} seats
            {flight.seatsCabinFirst ? ` (${flight.seatsCabinFirst}F / ${flight.seatsCabinCoach}Y)` : ""}
          </Chip>
        ) : flight.aircraft?.typicalSeats ? (
          <Chip>~{flight.aircraft.typicalSeats} seats (typical for type)</Chip>
        ) : null}
        {flight.filedAirspeedKt ? <Chip>Filed cruise ~{flight.filedAirspeedKt} kt</Chip> : flight.aircraft?.typicalCruiseKt ? <Chip>~{flight.aircraft.typicalCruiseKt} kt typical cruise</Chip> : null}
        {flight.filedAltitudeFt ? <Chip>Filed altitude FL{Math.round(flight.filedAltitudeFt / 100)}</Chip> : null}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
          background: r.bg,
          borderRadius: 12,
          padding: "16px 20px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase", color: r.color, background: "white", padding: "5px 10px", borderRadius: 100 }}>
            {risk?.level || "Low"} Delay Risk
          </div>
          <div style={{ fontSize: 13, color: "oklch(0.35 0.01 250)" }}>{risk?.reason}</div>
        </div>
        <div style={{ display: "flex", gap: 20, fontSize: 12, color: TEXT_MUTED }}>
          <div>
            {otpPercent != null ? (
              <>
                <span style={{ fontWeight: 700, color: "oklch(0.2 0.015 250)" }}>{otpPercent}%</span> on-time (30d)
              </>
            ) : (
              "On-time history unavailable"
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Chip({ children }) {
  return (
    <div style={{ fontSize: 12, fontWeight: 600, background: "white", padding: "6px 12px", borderRadius: 100 }}>{children}</div>
  );
}
