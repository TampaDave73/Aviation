// Derives a Low/Medium/High delay-risk badge from live status + recent on-time-performance +
// route weather/turbulence severity. This is a heuristic computed from the other data sources
// on this page — no single API provides a "delay risk score", so we're transparent that it's
// derived, and always include the `reason` sentence explaining why.
export function computeDelayRisk({ departureDelayMin, cancelled, onTimePercent, turbSegments, groundStop }) {
  let score = 0;
  const reasons = [];

  if (cancelled) {
    return { level: "High", reason: "This flight has been cancelled." };
  }
  if (groundStop) {
    score += 3;
    reasons.push("a ground stop is currently active at one of the airports");
  }
  if (departureDelayMin != null) {
    if (departureDelayMin >= 45) {
      score += 3;
      reasons.push(`it's already showing a ${departureDelayMin}-minute delay`);
    } else if (departureDelayMin >= 15) {
      score += 1;
      reasons.push(`it's showing a short ${departureDelayMin}-minute delay`);
    }
  }
  if (onTimePercent != null) {
    if (onTimePercent < 60) {
      score += 2;
      reasons.push(`this flight has only been on time ${onTimePercent}% of the last 30 days`);
    } else if (onTimePercent < 80) {
      score += 1;
      reasons.push(`this flight has been on time ${onTimePercent}% of the last 30 days`);
    }
  }
  const worstTurb = (turbSegments || []).reduce((max, s) => {
    const rank = { Smooth: 0, "Light chop": 1, Moderate: 2, Severe: 3 }[s.level] ?? 0;
    return Math.max(max, rank);
  }, 0);
  if (worstTurb >= 2) {
    score += 2;
    reasons.push("moderate or worse turbulence is forecast along the route");
  }

  let level = "Low";
  if (score >= 5) level = "High";
  else if (score >= 2) level = "Medium";

  let reason;
  if (reasons.length === 0) {
    reason =
      onTimePercent != null
        ? `Clear conditions and ${onTimePercent}% on-time performance over the last 30 days for this flight.`
        : "No significant delay factors detected right now.";
  } else {
    reason = capitalize(reasons.join(", and ")) + ".";
  }

  return { level, reason };
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
