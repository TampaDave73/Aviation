"use client";
import { useCallback, useMemo, useState } from "react";
import SearchHeader from "@/components/SearchHeader";
import OverviewHero from "@/components/OverviewHero";
import RouteMap from "@/components/RouteMap";
import PanelList from "@/components/PanelList";
import { SAMPLE_FLIGHT, SAMPLE_OTP } from "@/lib/sampleData";
import { computeDelayRisk } from "@/lib/delayRisk";
import { boundingBox } from "@/lib/geo";
import { BG_PAGE, TEXT_MAIN, TEXT_MUTED, BORDER, ACCENT } from "@/lib/theme";

function tomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

async function postJson(url, body) {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return await res.json();
  } catch (err) {
    return { ok: false, reason: "network_error" };
  }
}

async function getJson(url) {
  try {
    const res = await fetch(url);
    return await res.json();
  } catch (err) {
    return { ok: false, reason: "network_error" };
  }
}

export default function Page() {
  const [mode, setMode] = useState("flight");
  const [flightNumber, setFlightNumber] = useState("AA1136");
  const [origin, setOrigin] = useState("TPA");
  const [destination, setDestination] = useState("BOS");
  const [date, setDate] = useState(tomorrow());

  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dataMode, setDataMode] = useState("live");
  const [flight, setFlight] = useState(null);
  const [otp, setOtp] = useState(null);
  const [metarAirports, setMetarAirports] = useState(null);
  const [turbSegments, setTurbSegments] = useState(null);
  const [turbUnavailable, setTurbUnavailable] = useState(false);
  const [radarTileUrl, setRadarTileUrl] = useState(null);
  const [radarUnavailable, setRadarUnavailable] = useState(false);
  const [pireps, setPireps] = useState(null);
  const [pirepsUnavailable, setPirepsUnavailable] = useState(false);
  const [statusByIata, setStatusByIata] = useState({});
  const [atcUnavailable, setAtcUnavailable] = useState(false);
  const [notams, setNotams] = useState(null);
  const [notamsUnavailableReason, setNotamsUnavailableReason] = useState(null);
  const [mapOverlay, setMapOverlay] = useState("radar");

  const loadPireps = useCallback(async (waypoints) => {
    if (!waypoints || waypoints.length < 2) return;
    const bbox = boundingBox(waypoints, 3);
    const url = `/api/pireps?minLat=${bbox.minLat}&minLon=${bbox.minLon}&maxLat=${bbox.maxLat}&maxLon=${bbox.maxLon}`;
    const result = await getJson(url);
    if (result.ok) setPireps(result.data);
    else setPirepsUnavailable(true);
  }, []);

  const handleOverlayChange = useCallback(
    (next) => {
      setMapOverlay(next);
      if (next === "reports" && pireps === null && !pirepsUnavailable) {
        loadPireps(flight?.waypoints);
      }
    },
    [pireps, pirepsUnavailable, flight, loadPireps]
  );

  const handleSearch = useCallback(async () => {
    setSearched(true);
    setLoading(true);
    setError(null);
    setOtp(null);
    setMetarAirports(null);
    setTurbSegments(null);
    setTurbUnavailable(false);
    setRadarTileUrl(null);
    setRadarUnavailable(false);
    setPireps(null);
    setPirepsUnavailable(false);
    setStatusByIata({});
    setAtcUnavailable(false);
    setNotams(null);
    setNotamsUnavailableReason(null);
    setMapOverlay("radar");

    const params = new URLSearchParams({ mode, date });
    if (mode === "flight") params.set("ident", flightNumber);
    else {
      params.set("origin", origin);
      params.set("destination", destination);
    }

    const flightResult = await getJson(`/api/flight?${params.toString()}`);

    let resolvedFlight;
    let resolvedMode;
    if (flightResult.ok) {
      resolvedFlight = flightResult.data;
      resolvedMode = "live";
    } else if (flightResult.reason === "missing_api_key") {
      resolvedFlight = { ...SAMPLE_FLIGHT };
      resolvedMode = "sample";
    } else {
      setLoading(false);
      setError(
        flightResult.reason === "not_found"
          ? "No matching flight found for that search. Double-check the flight number/route and date."
          : "Couldn't reach FlightAware right now. Try again shortly."
      );
      return;
    }

    setFlight(resolvedFlight);
    setDataMode(resolvedMode);
    setLoading(false);

    const originAirport = resolvedFlight.origin;
    const destAirport = resolvedFlight.destination;

    if (resolvedMode === "sample") {
      setOtp(SAMPLE_OTP);
    } else {
      getJson(`/api/otp?ident=${encodeURIComponent(resolvedFlight.ident)}`).then((r) => {
        if (r.ok) setOtp(r.data);
      });
    }

    if (originAirport?.icao && destAirport?.icao) {
      postJson("/api/metar", {
        airports: [
          { icao: originAirport.icao, label: originAirport.iata || originAirport.icao, timezone: originAirport.timezone },
          { icao: destAirport.icao, label: destAirport.iata || destAirport.icao, timezone: destAirport.timezone },
        ],
      }).then((r) => {
        if (r.ok) setMetarAirports(r.data);
      });

      postJson("/api/airport-status", {
        airports: [
          { iata: originAirport.iata, name: originAirport.name },
          { iata: destAirport.iata, name: destAirport.name },
        ],
      }).then((r) => {
        if (r.ok) {
          const byIata = {};
          for (const a of r.data.airports) byIata[a.iata] = a;
          setStatusByIata(byIata);
        } else {
          setAtcUnavailable(true);
        }
      });

      postJson("/api/notams", {
        airports: [
          { icao: originAirport.icao, label: originAirport.iata || originAirport.icao },
          { icao: destAirport.icao, label: destAirport.iata || destAirport.icao },
        ],
      }).then((r) => {
        if (r.ok) setNotams(r.data);
        else setNotamsUnavailableReason(r.reason || "unavailable");
      });
    }

    if (resolvedFlight.waypoints && resolvedFlight.waypoints.length >= 2) {
      postJson("/api/turbulence", { waypoints: resolvedFlight.waypoints }).then((r) => {
        if (r.ok) setTurbSegments(r.data);
        else setTurbUnavailable(true);
      });
    } else {
      setTurbUnavailable(true);
    }

    getJson("/api/radar").then((r) => {
      if (r.ok) setRadarTileUrl(r.data.tileUrlTemplate);
      else setRadarUnavailable(true);
    });
  }, [mode, date, flightNumber, origin, destination]);

  const risk = useMemo(() => {
    if (!flight) return null;
    return computeDelayRisk({
      departureDelayMin: flight.departureDelayMin,
      cancelled: flight.cancelled,
      onTimePercent: otp?.onTimePercent ?? null,
      turbSegments,
      groundStop: Object.values(statusByIata).some((a) => a.status?.type?.toLowerCase().includes("ground stop")),
    });
  }, [flight, otp, turbSegments, statusByIata]);

  return (
    <div style={{ minHeight: "100vh", background: BG_PAGE, fontFamily: "Helvetica, Arial, sans-serif", color: TEXT_MAIN }}>
      <SearchHeader
        mode={mode}
        onModeChange={setMode}
        flightNumber={flightNumber}
        onFlightNumberChange={setFlightNumber}
        origin={origin}
        onOriginChange={setOrigin}
        destination={destination}
        onDestinationChange={setDestination}
        date={date}
        onDateChange={setDate}
        onSearch={handleSearch}
        loading={loading}
      />

      <main style={{ maxWidth: 1180, margin: "0 auto", padding: 24 }}>
        {!searched && (
          <div style={{ background: "white", border: `1px solid ${BORDER}`, borderRadius: 16, padding: 48, textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Search a flight to get started</div>
            <div style={{ fontSize: 14, color: TEXT_MUTED, maxWidth: 480, margin: "0 auto" }}>
              Enter a flight number (e.g. AA1136) or a route (e.g. TPA → BOS) and a departure date within the
              next 24–48 hours, then hit Search.
            </div>
          </div>
        )}

        {searched && loading && (
          <div style={{ background: "white", border: `1px solid ${BORDER}`, borderRadius: 16, padding: 48, textAlign: "center", fontSize: 14, color: TEXT_MUTED }}>
            Looking up your flight…
          </div>
        )}

        {searched && !loading && error && (
          <div style={{ background: "oklch(0.97 0.03 25)", border: "1px solid oklch(0.85 0.05 25)", borderRadius: 16, padding: 24, fontSize: 14, color: "oklch(0.4 0.15 25)" }}>
            {error}
          </div>
        )}

        {searched && !loading && !error && flight && (
          <>
            {dataMode === "sample" && (
              <div
                style={{
                  fontSize: 13,
                  color: ACCENT,
                  background: "oklch(0.96 0.03 258)",
                  border: `1px solid oklch(0.88 0.05 258)`,
                  borderRadius: 12,
                  padding: "10px 16px",
                  marginBottom: 16,
                }}
              >
                Live flight data requires a FlightAware AeroAPI key. Set <code>FLIGHTAWARE_API_KEY</code> in your
                environment to replace this with real schedule, gate, aircraft, and on-time-performance data.
                Showing sample data for American 1136 (TPA → BOS) below.
              </div>
            )}

            <OverviewHero flight={flight} date={date} dataMode={dataMode} risk={risk} otpPercent={otp?.onTimePercent ?? null} />

            <RouteMap
              waypoints={flight.waypoints}
              overlay={mapOverlay}
              onOverlayChange={handleOverlayChange}
              radarTileUrl={radarTileUrl}
              radarUnavailable={radarUnavailable}
              turbSegments={turbSegments}
              turbUnavailable={turbUnavailable}
              pireps={pireps}
              pirepsUnavailable={pirepsUnavailable}
            />

            <PanelList
              data={{
                flight,
                waypoints: flight.waypoints,
                radarTileUrl,
                radarUnavailable,
                turbSegments,
                turbUnavailable,
                pireps,
                metarAirports,
                otp,
                statusByIata,
                atcUnavailable,
                notams,
                notamsUnavailableReason,
              }}
            />

            <div style={{ textAlign: "center", fontSize: 12, color: "oklch(0.6 0.008 250)", padding: "28px 0 8px" }}>
              {dataMode === "sample" ? "Sample data for demonstration · not live flight information" : "Live data from FlightAware, NOAA, and the FAA · refresh to update"}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
