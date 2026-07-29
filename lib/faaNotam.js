// FAA NOTAM Search API (free, requires a client_id/client_secret from https://api.faa.gov/).
// Docs: https://api.faa.gov/s/ -> "NOTAM API"
const BASE_URL = "https://external-api.faa.gov/notamapi/v1/notams";

function credentials() {
  return {
    clientId: process.env.FAA_NOTAM_CLIENT_ID || "",
    clientSecret: process.env.FAA_NOTAM_CLIENT_SECRET || "",
  };
}

export function hasNotamCredentials() {
  const { clientId, clientSecret } = credentials();
  return Boolean(clientId && clientSecret);
}

export async function getNotamsForAirport(icaoCode) {
  const { clientId, clientSecret } = credentials();
  if (!clientId || !clientSecret) return { ok: false, reason: "missing_credentials" };

  const url = new URL(BASE_URL);
  url.searchParams.set("icaoLocation", icaoCode);
  url.searchParams.set("pageSize", "10");
  url.searchParams.set("responseFormat", "geoJson");

  let res;
  try {
    res = await fetch(url, {
      headers: {
        client_id: clientId,
        client_secret: clientSecret,
        Accept: "application/json",
      },
      cache: "no-store",
    });
  } catch (err) {
    return { ok: false, reason: "network_error", detail: String(err) };
  }
  if (res.status === 401 || res.status === 403) return { ok: false, reason: "unauthorized" };
  if (!res.ok) return { ok: false, reason: "upstream_error", status: res.status };

  let data;
  try {
    data = await res.json();
  } catch {
    return { ok: false, reason: "bad_response" };
  }

  const items = data.items || [];
  const notams = items
    .map((item) => {
      const core = item.properties?.coreNOTAMData?.notam;
      const translations = item.properties?.coreNOTAMData?.notamTranslation || [];
      const plain = translations.find((t) => t.type === "ICAO")?.simpleText;
      if (!core) return null;
      return {
        id: core.id,
        airportIcao: core.icaoLocation || icaoCode,
        classification: core.classification || null,
        effectiveStart: core.effectiveStart || null,
        effectiveEnd: core.effectiveEnd || null,
        rawText: plain || core.text || "",
      };
    })
    .filter(Boolean);

  return { ok: true, data: notams };
}
