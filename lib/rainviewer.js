// RainViewer public radar API — free, no key required. Docs: https://www.rainviewer.com/api.html
const BASE_URL = "https://api.rainviewer.com/public/weather-maps.json";

export async function getRadarFrames() {
  try {
    const res = await fetch(BASE_URL, { cache: "no-store" });
    if (!res.ok) return { ok: false, reason: "upstream_error", status: res.status };
    const data = await res.json();
    const host = data.host;
    const past = data.radar?.past || [];
    const latest = past[past.length - 1];
    if (!latest) return { ok: false, reason: "not_found" };
    return {
      ok: true,
      data: {
        // Leaflet tile template — {z}/{x}/{y} filled in by react-leaflet's TileLayer.
        tileUrlTemplate: `${host}${latest.path}/256/{z}/{x}/{y}/2/1_1.png`,
        timestamp: latest.time,
      },
    };
  } catch (err) {
    return { ok: false, reason: "network_error", detail: String(err) };
  }
}
