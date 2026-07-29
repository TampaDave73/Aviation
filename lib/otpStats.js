const ON_TIME_THRESHOLD_SEC = 15 * 60;

function classify(flight) {
  if (flight.cancelled) return "Cancelled";
  const delaySec = flight.departureDelaySec;
  if (delaySec != null && delaySec > ON_TIME_THRESHOLD_SEC) return "Delayed";
  return "On time";
}

function dayLabel(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

// `flights` — normalized history array from lib/flightaware.js getFlightHistory(), most recent last.
export function buildOtpHistory(flights, { limit = 10 } = {}) {
  const sorted = [...flights].sort((a, b) => new Date(a.scheduledOut) - new Date(b.scheduledOut));
  const recent = sorted.slice(-limit);

  const history = recent.map((f) => {
    const status = classify(f);
    const delayMin = f.departureDelaySec ? Math.round(f.departureDelaySec / 60) : 0;
    return {
      label: dayLabel(f.scheduledOut),
      status,
      delayMin,
      barHeight: status === "Cancelled" ? "100%" : status === "Delayed" ? `${Math.min(20 + delayMin, 100)}%` : "20%",
      color:
        status === "On time"
          ? "oklch(0.62 0.15 150)"
          : status === "Delayed"
            ? "oklch(0.75 0.15 75)"
            : "oklch(0.58 0.19 25)",
    };
  });

  const last30 = sorted.filter((f) => {
    const days = (Date.now() - new Date(f.scheduledOut).getTime()) / 86400000;
    return days <= 30;
  });
  const onTimeCount = last30.filter((f) => classify(f) === "On time").length;
  const onTimePercent = last30.length > 0 ? Math.round((onTimeCount / last30.length) * 100) : null;

  return { history, onTimePercent, sampleSize: last30.length };
}
