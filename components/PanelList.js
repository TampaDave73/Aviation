"use client";
import { useEffect, useRef, useState } from "react";
import Panel from "./Panel";
import WeatherPanel from "./panels/WeatherPanel";
import TurbulencePanel from "./panels/TurbulencePanel";
import MetarPanel from "./panels/MetarPanel";
import OtpPanel from "./panels/OtpPanel";
import AirportPanel from "./panels/AirportPanel";
import NotamPanel from "./panels/NotamPanel";
import ProgressPanel from "./panels/ProgressPanel";
import AtcPanel from "./panels/AtcPanel";

const DEFAULT_ORDER = ["weather", "turb", "metar", "otp", "airport", "notam", "progress", "atc"];
const STORAGE_KEY = "flightpath.panelOrder.v1";

export default function PanelList({ data }) {
  const [order, setOrder] = useState(DEFAULT_ORDER);
  const [open, setOpen] = useState(() => Object.fromEntries(DEFAULT_ORDER.map((id) => [id, true])));
  const dragId = useRef(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (Array.isArray(saved) && saved.length === DEFAULT_ORDER.length) setOrder(saved);
    } catch {
      // ignore malformed storage
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
  }, [order]);

  const toggle = (id) => setOpen((s) => ({ ...s, [id]: !s[id] }));
  const handleDrop = (targetId) => {
    const dragged = dragId.current;
    if (!dragged || dragged === targetId) return;
    setOrder((prev) => {
      const next = [...prev];
      const from = next.indexOf(dragged);
      const to = next.indexOf(targetId);
      if (from === -1 || to === -1) return prev;
      next.splice(from, 1);
      next.splice(to, 0, dragged);
      return next;
    });
    dragId.current = null;
  };

  const {
    flight,
    waypoints,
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
  } = data;

  const originTrend = metarAirports?.find((a) => a.icao === flight.origin?.icao)?.tafTrend;
  const destTrend = metarAirports?.find((a) => a.icao === flight.destination?.icao)?.tafTrend;

  const meta = {
    weather: { title: "Weather map & radar", summary: radarUnavailable ? "Live radar unavailable" : "En route conditions" },
    turb: {
      title: "Turbulence forecast & advisory",
      summary: turbUnavailable ? "Forecast unavailable" : turbSegments?.some((s) => s.level !== "Smooth") ? "Some chop forecast en route" : "Mostly smooth",
    },
    metar: { title: "Weather at each airport", summary: `${flight.origin?.iata || "Origin"} & ${flight.destination?.iata || "Destination"} current conditions` },
    otp: { title: "On-time performance history", summary: `${flight.ident} · last ${otp?.sampleSize || 0} departures` },
    airport: { title: "Airport info", summary: `${flight.origin?.iata || "—"} & ${flight.destination?.iata || "—"} status` },
    notam: { title: "Runway & airfield notices", summary: notams?.length ? `${notams.length} notice${notams.length === 1 ? "" : "s"}, in plain English` : "Plain-English airfield notices" },
    progress: { title: "Live flight progress", summary: flight.lastPosition ? "In flight" : "Not yet departed" },
    atc: { title: "Air traffic delays", summary: atcUnavailable ? "Status unavailable" : "Current ground stop / delay status" },
  };

  const content = {
    weather: (
      <WeatherPanel
        waypoints={waypoints}
        radarTileUrl={radarTileUrl}
        radarUnavailable={radarUnavailable}
        originTrend={originTrend}
        destTrend={destTrend}
        originLabel={flight.origin?.iata}
        destLabel={flight.destination?.iata}
      />
    ),
    turb: <TurbulencePanel segments={turbSegments} unavailable={turbUnavailable} />,
    metar: <MetarPanel airports={metarAirports} />,
    otp: <OtpPanel history={otp?.history} unavailable={!otp} />,
    airport: (
      <AirportPanel
        origin={flight.origin}
        destination={flight.destination}
        terminalOrigin={flight.terminalOrigin}
        gateOrigin={flight.gateOrigin}
        terminalDestination={flight.terminalDestination}
        gateDestination={flight.gateDestination}
        statusByIata={statusByIata}
      />
    ),
    notam: <NotamPanel notams={notams} unavailableReason={notamsUnavailableReason} />,
    progress: <ProgressPanel lastPosition={flight.lastPosition} progressPercent={flight.progressPercent} />,
    atc: <AtcPanel statusByIata={statusByIata} origin={flight.origin} destination={flight.destination} unavailable={atcUnavailable} />,
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))", gap: 20 }}>
      {order.map((id) => (
        <Panel
          key={id}
          id={id}
          title={meta[id].title}
          summary={meta[id].summary}
          open={open[id]}
          onToggle={toggle}
          onDragStart={(dragged) => (dragId.current = dragged)}
          onDrop={handleDrop}
        >
          {content[id]}
        </Panel>
      ))}
    </div>
  );
}
