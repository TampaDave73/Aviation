"use client";
import { ACCENT, TAB_INACTIVE, BORDER, BG_PILL } from "@/lib/theme";

const tabButtonStyle = (active) => ({
  border: "none",
  background: active ? "white" : "transparent",
  color: active ? ACCENT : TAB_INACTIVE,
  fontWeight: 600,
  fontSize: 13,
  padding: "7px 14px",
  borderRadius: 6,
  cursor: "pointer",
});

const inputStyle = {
  border: `1px solid ${BORDER}`,
  borderRadius: 8,
  padding: "9px 12px",
  fontSize: 14,
  fontFamily: "inherit",
};

export default function SearchHeader({
  mode,
  onModeChange,
  flightNumber,
  onFlightNumberChange,
  origin,
  onOriginChange,
  destination,
  onDestinationChange,
  date,
  onDateChange,
  onSearch,
  loading,
}) {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        background: "white",
        borderBottom: `1px solid ${BORDER}`,
        padding: "14px 24px",
      }}
    >
      <div style={{ maxWidth: 1180, margin: "0 auto", display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: ACCENT, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 14, height: 14, borderRadius: 2, background: "white", transform: "rotate(45deg)" }} />
          </div>
          <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: "-0.01em" }}>Flightpath</div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", flex: 1 }}>
          <div style={{ display: "flex", background: BG_PILL, borderRadius: 8, padding: 3, gap: 2 }}>
            <button onClick={() => onModeChange("flight")} style={tabButtonStyle(mode === "flight")}>
              Flight #
            </button>
            <button onClick={() => onModeChange("route")} style={tabButtonStyle(mode === "route")}>
              Route
            </button>
          </div>

          {mode === "flight" ? (
            <input
              value={flightNumber}
              onChange={(e) => onFlightNumberChange(e.target.value)}
              placeholder="e.g. AA 1136"
              style={{ ...inputStyle, width: 150 }}
            />
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <input
                value={origin}
                onChange={(e) => onOriginChange(e.target.value.toUpperCase())}
                placeholder="TPA"
                style={{ ...inputStyle, width: 76, textTransform: "uppercase" }}
              />
              <span style={{ color: TAB_INACTIVE, fontSize: 13 }}>&#8594;</span>
              <input
                value={destination}
                onChange={(e) => onDestinationChange(e.target.value.toUpperCase())}
                placeholder="BOS"
                style={{ ...inputStyle, width: 76, textTransform: "uppercase" }}
              />
            </div>
          )}

          <input
            type="date"
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
            style={{ ...inputStyle, color: "oklch(0.2 0.015 250)" }}
          />

          <button
            onClick={onSearch}
            disabled={loading}
            style={{
              border: "none",
              background: ACCENT,
              color: "white",
              fontWeight: 600,
              fontSize: 14,
              padding: "9px 18px",
              borderRadius: 8,
              cursor: loading ? "default" : "pointer",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Searching…" : "Search"}
          </button>
        </div>
      </div>
      <div style={{ maxWidth: 1180, margin: "6px auto 0", fontSize: 12, color: TAB_INACTIVE }}>
        Enter a flight number or route and a departure date (next 24–48h works best). Drag any card below by its handle to reorder.
      </div>
    </header>
  );
}
