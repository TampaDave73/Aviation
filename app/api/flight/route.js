import { NextResponse } from "next/server";
import {
  getFlightByIdent,
  getFlightByRoute,
  getAirport,
  hasFlightAwareKey,
  guessIcao,
} from "@/lib/flightaware";
import { describeAircraftType } from "@/lib/aircraftTypes";
import { haversineMiles, routePoints } from "@/lib/geo";

export const dynamic = "force-dynamic";

async function enrichAirport(ref, fallbackCode) {
  const code = ref?.icao || guessIcao(fallbackCode);
  if (!code) return null;
  const result = await getAirport(code);
  if (result.ok) return result.data;
  // Fall back to whatever AeroAPI gave us in the flight object itself, without lat/lon.
  return ref
    ? { icao: ref.icao, iata: ref.iata, name: ref.name, city: ref.city, timezone: ref.timezone, lat: null, lon: null }
    : null;
}

export async function GET(request) {
  if (!hasFlightAwareKey()) {
    return NextResponse.json(
      { ok: false, reason: "missing_api_key", message: "Set FLIGHTAWARE_API_KEY to enable live flight lookup." },
      { status: 200 }
    );
  }

  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("mode") || "flight";
  const date = searchParams.get("date");
  if (!date) {
    return NextResponse.json({ ok: false, reason: "bad_request", message: "date is required" }, { status: 400 });
  }

  let result;
  if (mode === "route") {
    const origin = searchParams.get("origin");
    const destination = searchParams.get("destination");
    if (!origin || !destination) {
      return NextResponse.json({ ok: false, reason: "bad_request", message: "origin and destination are required" }, { status: 400 });
    }
    result = await getFlightByRoute(origin, destination, date);
  } else {
    const ident = searchParams.get("ident");
    if (!ident) {
      return NextResponse.json({ ok: false, reason: "bad_request", message: "ident is required" }, { status: 400 });
    }
    result = await getFlightByIdent(ident, date);
  }

  if (!result.ok) {
    return NextResponse.json(result, { status: 200 });
  }

  const f = result.data;
  const [originAirport, destAirport] = await Promise.all([
    enrichAirport(f.origin, f.origin?.icao),
    enrichAirport(f.destination, f.destination?.icao),
  ]);

  let distanceMi = f.routeDistanceMi;
  let waypoints = null;
  if (originAirport?.lat && destAirport?.lat) {
    if (!distanceMi) distanceMi = Math.round(haversineMiles(originAirport.lat, originAirport.lon, destAirport.lat, destAirport.lon));
    const pts = routePoints(originAirport, destAirport, 6);
    waypoints = pts.map((p, i) => ({
      code: i === 0 ? originAirport.iata || originAirport.icao : i === pts.length - 1 ? destAirport.iata || destAirport.icao : `WP${i}`,
      lat: p.lat,
      lon: p.lon,
      distMi: Math.round(distanceMi * p.fraction),
    }));
  }

  const aircraft = describeAircraftType(f.aircraftTypeIcao);

  return NextResponse.json({
    ok: true,
    data: {
      ident: f.ident,
      operator: f.operator,
      flightNumber: f.flightNumber,
      registration: f.registration,
      aircraft,
      cancelled: f.cancelled,
      diverted: f.diverted,
      status: f.status,
      origin: originAirport,
      destination: destAirport,
      gateOrigin: f.gateOrigin,
      gateDestination: f.gateDestination,
      terminalOrigin: f.terminalOrigin,
      terminalDestination: f.terminalDestination,
      scheduledOut: f.scheduledOut,
      estimatedOut: f.estimatedOut,
      actualOut: f.actualOut,
      scheduledIn: f.scheduledIn,
      estimatedIn: f.estimatedIn,
      actualIn: f.actualIn,
      departureDelayMin: f.departureDelaySec != null ? Math.round(f.departureDelaySec / 60) : null,
      arrivalDelayMin: f.arrivalDelaySec != null ? Math.round(f.arrivalDelaySec / 60) : null,
      filedRoute: f.filedRoute,
      distanceMi,
      filedAirspeedKt: f.filedAirspeedKt,
      filedAltitudeFt: f.filedAltitudeFt,
      progressPercent: f.progressPercent,
      seatsCabinFirst: f.seatsCabinFirst,
      seatsCabinBusiness: f.seatsCabinBusiness,
      seatsCabinCoach: f.seatsCabinCoach,
      seatsTotal: f.seatsTotal,
      lastPosition: f.lastPosition,
      waypoints,
    },
  });
}
