// NOAA Aviation Weather Center Data API — free, no key required.
// Docs: https://aviationweather.gov/data/api/
const BASE_URL = "https://aviationweather.gov/api/data";

async function awGet(path, params = {}) {
  const url = new URL(BASE_URL + path);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
  }
  try {
    const res = await fetch(url, { headers: { Accept: "application/json" }, cache: "no-store" });
    if (!res.ok) return { ok: false, reason: "upstream_error", status: res.status };
    const data = await res.json();
    return { ok: true, data };
  } catch (err) {
    return { ok: false, reason: "network_error", detail: String(err) };
  }
}

export async function getMetars(icaoCodes) {
  return awGet("/metar", { ids: icaoCodes.join(","), format: "json" });
}

export async function getTafs(icaoCodes) {
  return awGet("/taf", { ids: icaoCodes.join(","), format: "json" });
}

// Graphical AIRMET turbulence polygons (continental US, updated every ~6h in 3h forecast steps).
export async function getTurbulenceGairmets() {
  return awGet("/gairmet", { type: "turb", format: "json" });
}

// AIRMET/SIGMET (covers turbulence advisories outside G-AIRMET's CONUS-only coverage too).
export async function getAirSigmets() {
  return awGet("/airsigmet", { format: "json" });
}

// Pilot reports (PIREPs) within a bounding box: "minLat,minLon,maxLat,maxLon".
export async function getPireps(bbox) {
  return awGet("/pirep", {
    format: "json",
    bbox: `${bbox.minLat},${bbox.minLon},${bbox.maxLat},${bbox.maxLon}`,
  });
}
