# Flightpath — Flight Dashboard

A single-flight dashboard: weather/radar, turbulence forecast, on-time performance history,
aircraft/equipment details, airport info, plain-English NOTAMs, live flight progress, and air
traffic delay status. Built with Next.js (App Router). Implements the design in
`project/Flight Dashboard.dc.html` (see `chats/chat1.md` for the design brief).

## Data sources

| Data | Source | Cost |
|---|---|---|
| Flight schedule, gates/terminals, aircraft type & tail, seat config, live position, on-time-performance history | [FlightAware AeroAPI](https://www.flightaware.com/aeroapi/) | **Paid** (a few cents per query) |
| METAR/TAF, turbulence (G-AIRMET/AIRMET/SIGMET), pilot reports (PIREPs) | [NOAA Aviation Weather Center](https://aviationweather.gov/data/api/) | Free, no key |
| Radar imagery | [RainViewer](https://www.rainviewer.com/api.html) | Free, no key |
| Airport ground stops/delays | [FAA Airport Status (ASWS)](https://nasstatus.faa.gov/) | Free, no key |
| NOTAMs, translated to plain English | [FAA NOTAM API](https://api.faa.gov/) | Free, requires registration |

The delay-risk badge (Low/Medium/High) is a heuristic computed from the sources above — no API
provides a risk score directly, so `lib/delayRisk.js` derives it from live delay status, 30-day
on-time percentage, forecast turbulence severity, and ground-stop status.

**When `FLIGHTAWARE_API_KEY` isn't set**, the dashboard falls back to a bundled sample flight
(American 1136, TPA → BOS) so the UI is fully demoable without a paid key — clearly labeled
"SAMPLE DATA" in the UI. Everything gated on free APIs (weather, turbulence, airport status,
radar, NOTAMs) always attempts a live call regardless of FlightAware, and shows an honest
"couldn't load" message if that specific source is unavailable — it never substitutes fake data
for a source that's supposed to be live.

## Setup

```bash
npm install
cp .env.example .env.local
# edit .env.local — see below
npm run dev
```

Open http://localhost:3000.

### Environment variables

- `FLIGHTAWARE_API_KEY` — from [flightaware.com/aeroapi](https://www.flightaware.com/aeroapi/).
  Without it, the app runs in sample-data mode (see above).
- `FAA_NOTAM_CLIENT_ID` / `FAA_NOTAM_CLIENT_SECRET` — register for free at
  [api.faa.gov](https://api.faa.gov/) ("NOTAM API" product). Without these, the NOTAMs panel
  shows a message explaining how to enable it instead of fabricating notices.

No other keys are required — NOAA, RainViewer, and FAA ASWS are open and unauthenticated.

### A note on this sandbox

This app was built in a network-restricted sandbox that couldn't reach
`aeroapi.flightaware.com`, `aviationweather.gov`, `api.rainviewer.com`, `soa.smext.faa.gov`, or
`external-api.faa.gov` — every outbound call to those hosts returns a graceful "unavailable"
state here by design (see the fallback handling in each `app/api/*/route.js`), which is exactly
what you'd see with a bad network connection or a missing key. That plumbing was verified against
each provider's documented request/response shape, but **hasn't been exercised against live
traffic** — when you run it somewhere with real network access and your API keys, watch the
first few real searches for any field-name mismatches (aviation APIs occasionally rename JSON
fields) and let me know if anything looks off.

## Project layout

- `app/page.js` — the dashboard page (search, hero, route map, draggable panel grid)
- `app/api/*/route.js` — server-side proxies that hold API keys and normalize responses
- `lib/` — API clients (`flightaware.js`, `aviationWeather.js`, `faaNotam.js`,
  `faaAirportStatus.js`, `rainviewer.js`), translators (`metarTranslate.js`, `tafTranslate.js`,
  `notamTranslate.js`), and derived logic (`delayRisk.js`, `otpStats.js`, `turbulence.js`, `geo.js`)
- `components/` — UI, including `components/panels/*` for each expandable card

## Known scope limits

- **Aircraft "typical" figures**: seat count and cruise speed are the *specific flight's* real
  values when AeroAPI provides them (`seatsCabinFirst/Business/Coach`, `filedAirspeedKt`), and
  fall back to a small reference table of typical figures for that aircraft type (labeled
  "typical") when the airline hasn't published exact numbers. Wi-Fi availability and aircraft age
  aren't available from any public API and were left out rather than fabricated.
- **Turbulence-by-segment** classifies each route leg against NOAA's G-AIRMET/AIRMET-SIGMET
  polygons; it's a reasonable approximation, not the exact graphical product a dispatcher sees.
- **NOTAM plain-English translation** is a deterministic abbreviation-expansion pass (NOTAM
  phrasing is a fixed, documented abbreviation set), not a general-purpose text translator — the
  original text ships alongside it in the API response if you want to display it too.
- Panel order and open/closed state persist to `localStorage` (not accounted for in the original
  prototype, added since the brief asked for reorderable cards that "default to open").
