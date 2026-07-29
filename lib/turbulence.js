import { pointInGeometry } from "./geo";

const LEVELS = {
  SMOOTH: { level: "Smooth", color: "oklch(0.42 0.14 150)", bg: "oklch(0.95 0.05 150)" },
  LIGHT: { level: "Light chop", color: "oklch(0.5 0.13 75)", bg: "oklch(0.95 0.06 75)" },
  MODERATE: { level: "Moderate", color: "oklch(0.5 0.15 50)", bg: "oklch(0.95 0.06 50)" },
  SEVERE: { level: "Severe", color: "oklch(0.5 0.17 25)", bg: "oklch(0.95 0.05 25)" },
};

function severityRank(sev) {
  if (!sev) return 0;
  const s = sev.toUpperCase();
  if (s.includes("SEV")) return 3;
  if (s.includes("MOD")) return 2;
  if (s.includes("LGT") || s.includes("LIGHT")) return 1;
  return 0;
}

function rankToLevel(rank) {
  if (rank >= 3) return LEVELS.SEVERE;
  if (rank === 2) return LEVELS.MODERATE;
  if (rank === 1) return LEVELS.LIGHT;
  return LEVELS.SMOOTH;
}

// Normalizes a G-AIRMET / AIRMET-SIGMET feature (schema varies slightly by endpoint) into
// { severity, geometry } where geometry is GeoJSON Polygon/MultiPolygon, or null if unrecognized.
function normalizeFeature(raw) {
  const severity =
    raw.hazard?.severity || raw.severity || raw.hazard_severity || raw.hazardSeverity || null;
  const geometry = raw.geometry || raw.geom || null;
  if (!geometry || !geometry.type) return null;
  return { severity, geometry };
}

// `waypoints` — [{lat, lon}, ...] ordered along the route.
// `gairmetFeatures` / `airsigmetFeatures` — raw arrays from aviationWeather.js turbulence calls.
export function classifyRouteTurbulence(waypoints, gairmetFeatures = [], airsigmetFeatures = []) {
  const features = [
    ...(gairmetFeatures || []).map(normalizeFeature),
    ...(airsigmetFeatures || []).map(normalizeFeature),
  ].filter(Boolean);

  const segments = [];
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    const mid = { lat: (a.lat + b.lat) / 2, lon: (a.lon + b.lon) / 2 };

    let maxRank = 0;
    for (const f of features) {
      if (pointInGeometry([mid.lon, mid.lat], f.geometry)) {
        maxRank = Math.max(maxRank, severityRank(f.severity));
      }
    }

    segments.push({
      fromCode: a.code,
      toCode: b.code,
      segment: `${a.code} → ${b.code}`,
      ...rankToLevel(maxRank),
    });
  }
  return segments;
}
