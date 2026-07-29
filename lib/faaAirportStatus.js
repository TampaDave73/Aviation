// FAA Airport Status Web Service (ASWS) — free, no key required.
// Docs: https://nasstatus.faa.gov/api/airport-status-information
const BASE_URL = "https://soa.smext.faa.gov/asws/api/airport/status";

export async function getAirportStatus(iataCode) {
  try {
    const res = await fetch(`${BASE_URL}/${iataCode}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return { ok: false, reason: "upstream_error", status: res.status };
    const data = await res.json();
    return {
      ok: true,
      data: {
        iata: data.IATA || iataCode,
        name: data.Name || null,
        delayed: Boolean(data.Delay),
        status: data.Status
          ? {
              type: data.Status.Type || null,
              reason: data.Status.Reason || null,
              avgDelayMin: data.Status.AvgDelay || null,
              minDelayMin: data.Status.MinDelay || null,
              maxDelayMin: data.Status.MaxDelay || null,
              trend: data.Status.Trend || null,
              closureBegin: data.Status.ClosureBegin || null,
              closureEnd: data.Status.ClosureEnd || null,
            }
          : null,
        weather: data.Weather?.Weather || null,
        temperatureF: data.Weather?.Temp || null,
      },
    };
  } catch (err) {
    return { ok: false, reason: "network_error", detail: String(err) };
  }
}
