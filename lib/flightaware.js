// FlightAware AeroAPI client (paid). Docs: https://www.flightaware.com/aeroapi/
// Every function returns { ok: true, data } or { ok: false, reason } — callers must handle the
// failure case (missing key, network error, no matching flight) without throwing, since this is
// the one paid dependency in the app and is expected to be unavailable until a key is configured.

const BASE_URL = "https://aeroapi.flightaware.com/aeroapi";

function apiKey() {
  return process.env.FLIGHTAWARE_API_KEY || "";
}

export function hasFlightAwareKey() {
  return Boolean(apiKey());
}

async function faGet(path, params = {}) {
  if (!hasFlightAwareKey()) {
    return { ok: false, reason: "missing_api_key" };
  }
  const url = new URL(BASE_URL + path);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
  }
  let res;
  try {
    res = await fetch(url, {
      headers: { "x-apikey": apiKey(), Accept: "application/json" },
      // AeroAPI data changes fast; never let Next cache a stale flight status.
      cache: "no-store",
    });
  } catch (err) {
    return { ok: false, reason: "network_error", detail: String(err) };
  }
  if (res.status === 404) return { ok: false, reason: "not_found" };
  if (res.status === 401 || res.status === 403) return { ok: false, reason: "unauthorized" };
  if (res.status === 429) return { ok: false, reason: "rate_limited" };
  if (!res.ok) return { ok: false, reason: "upstream_error", status: res.status };
  try {
    const data = await res.json();
    return { ok: true, data };
  } catch (err) {
    return { ok: false, reason: "bad_response" };
  }
}

// Normalizes a US IATA code to the ICAO code AeroAPI/NOAA/FAA expect (K-prefixed) as a fallback
// when we don't yet have an authoritative code from AeroAPI's own airport lookup.
export function guessIcao(code) {
  if (!code) return null;
  const c = code.trim().toUpperCase();
  if (c.length === 4) return c;
  if (c.length === 3) return `K${c}`;
  return c;
}

export async function getAirport(code) {
  const id = guessIcao(code);
  const result = await faGet(`/airports/${id}`);
  if (!result.ok) return result;
  const a = result.data;
  return {
    ok: true,
    data: {
      icao: a.code_icao || id,
      iata: a.code_iata || (code.length === 3 ? code.toUpperCase() : null),
      name: a.name,
      city: a.city,
      timezone: a.timezone,
      lat: a.latitude,
      lon: a.longitude,
      elevationFt: a.elevation,
    },
  };
}

function normalizeAirportRef(ref) {
  if (!ref) return null;
  return {
    icao: ref.code_icao || ref.code || null,
    iata: ref.code_iata || null,
    name: ref.name || null,
    city: ref.city || null,
    timezone: ref.timezone || null,
  };
}

function normalizeFlight(f) {
  const seatsTotal =
    (f.seats_cabin_first || 0) + (f.seats_cabin_business || 0) + (f.seats_cabin_coach || 0);
  return {
    faFlightId: f.fa_flight_id,
    ident: f.ident,
    identIcao: f.ident_icao,
    identIata: f.ident_iata,
    operator: f.operator,
    operatorIcao: f.operator_icao,
    flightNumber: f.flight_number,
    registration: f.registration || null,
    aircraftTypeIcao: f.aircraft_type || null,
    cancelled: Boolean(f.cancelled),
    diverted: Boolean(f.diverted),
    status: f.status || null,
    origin: normalizeAirportRef(f.origin),
    destination: normalizeAirportRef(f.destination),
    gateOrigin: f.gate_origin || null,
    gateDestination: f.gate_destination || null,
    terminalOrigin: f.terminal_origin || null,
    terminalDestination: f.terminal_destination || null,
    scheduledOut: f.scheduled_out || null,
    estimatedOut: f.estimated_out || null,
    actualOut: f.actual_out || null,
    scheduledOff: f.scheduled_off || null,
    actualOff: f.actual_off || null,
    scheduledOn: f.scheduled_on || null,
    actualOn: f.actual_on || null,
    scheduledIn: f.scheduled_in || null,
    estimatedIn: f.estimated_in || null,
    actualIn: f.actual_in || null,
    departureDelaySec: f.departure_delay ?? null,
    arrivalDelaySec: f.arrival_delay ?? null,
    filedRoute: f.route || null,
    routeDistanceMi: f.route_distance || null,
    filedAirspeedKt: f.filed_airspeed || null,
    filedAltitudeFt: f.filed_altitude ? f.filed_altitude * 100 : null,
    progressPercent: f.progress_percent ?? null,
    seatsCabinFirst: f.seats_cabin_first || null,
    seatsCabinBusiness: f.seats_cabin_business || null,
    seatsCabinCoach: f.seats_cabin_coach || null,
    seatsTotal: seatsTotal || null,
    lastPosition: f.last_position
      ? {
          lat: f.last_position.latitude,
          lon: f.last_position.longitude,
          altitudeFt: f.last_position.altitude ? f.last_position.altitude * 100 : null,
          groundspeedKt: f.last_position.groundspeed,
          heading: f.last_position.heading,
          timestamp: f.last_position.timestamp,
        }
      : null,
  };
}

// Look up a flight by ident (e.g. "AA1136") for a given local date (YYYY-MM-DD).
// AeroAPI matches by a UTC window, so we widen by a day on each side and let the caller
// pick the instance whose scheduled_out date matches what the user asked for.
export async function getFlightByIdent(ident, date) {
  const cleanIdent = ident.replace(/\s+/g, "").toUpperCase();
  const start = new Date(`${date}T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() - 1);
  const end = new Date(`${date}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 2);

  const result = await faGet(`/flights/${cleanIdent}`, {
    start: start.toISOString(),
    end: end.toISOString(),
  });
  if (!result.ok) return result;

  const flights = (result.data.flights || []).map(normalizeFlight);
  if (flights.length === 0) return { ok: false, reason: "not_found" };

  // Prefer the instance scheduled to depart on the requested local date.
  const match =
    flights.find((f) => f.scheduledOut && f.scheduledOut.slice(0, 10) === date) || flights[0];
  return { ok: true, data: match, data_all: flights };
}

// Find a flight by route (origin/destination IATA/ICAO) and date — used for "Route" search mode.
export async function getFlightByRoute(origin, destination, date) {
  const originIcao = guessIcao(origin);
  const destIcao = guessIcao(destination);
  const result = await faGet(`/schedules/${date}/${date}`, {
    origin: originIcao,
    destination: destIcao,
  });
  if (!result.ok) return result;

  const scheduled = result.data.scheduled || [];
  if (scheduled.length === 0) return { ok: false, reason: "not_found" };

  // Schedules endpoint returns lighter-weight records; fetch the full flight for the first match.
  const first = scheduled[0];
  const ident = first.ident || first.operator_iata + first.flight_number;
  return getFlightByIdent(ident, date);
}

// Historical instances of the same ident over the prior N days, for on-time-performance stats.
export async function getFlightHistory(ident, { daysBack = 30 } = {}) {
  const cleanIdent = ident.replace(/\s+/g, "").toUpperCase();
  const end = new Date();
  const start = new Date();
  start.setUTCDate(start.getUTCDate() - daysBack);

  const result = await faGet(`/flights/${cleanIdent}`, {
    start: start.toISOString(),
    end: end.toISOString(),
  });
  if (!result.ok) return result;

  const flights = (result.data.flights || [])
    .map(normalizeFlight)
    .filter((f) => f.scheduledOut && new Date(f.scheduledOut) < new Date());
  return { ok: true, data: flights };
}
