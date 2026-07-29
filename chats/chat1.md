# Flight dashboard design brief

_Started 2026-07-29 19:46 UTC_

---

## User

I want you to design a flight dashboard for the web (also ios compatible).  The user will enter either a flight number, or a route (TPA-→BOS) for example, and a date of departure, which will be within the next 24-48 hours.

The dashboard will use all available public resources to provide a weather map, on time performance, turbulence forcast,  turbulence advisory, radar, fronts, etc.  Information on the equipment used (767, etc.) departure and arrival airport information, weather in each location, route map, etc.  As much data as a flying nerd could want about their flight, and information to help them ascertain if their might be delays, etc.

## Assistant

_[tool: questions_v2]_

## User

Questions answered:
- entry_mode: Both, toggle between them
- data_state: Use realistic mock/sample data for one example flight
- depth: Weather map & radar, Turbulence forecast/advisory, On-time performance history & delay risk, Aircraft/equipment details (tail number, seat map type), Departure & arrival airport info (gates, terminal, delays), Route map with waypoints, METAR/TAF weather at each airport, NOTAMs
- layout_density: Overview page + expandable detail panels
- platform_priority: Design responsive web-first, adapts down to mobile
- delay_risk: Yes, a clear risk score/badge (e.g. Low/Medium/High)
- tone: Friendly, plain-English explanations

## Assistant

_[tool: questions_v2]_

## User

Questions answered:
- visual_style: Clean light mode, airline-app style (white, crisp blue accents)

## Assistant

## Assistant

## Assistant

## Assistant

## Assistant

## Assistant

## Assistant

_[tool: dc_write]_

_[tool: ready_for_verification]_

Flight dashboard built with sample AA 1136 (TPA→BOS) data: search toggle (flight #/route), overview hero with delay-risk badge, route map, and 7 expandable panels covering weather/radar, turbulence, METAR/TAF, OTP history, aircraft, airport info, and NOTAMs.

## User

I would like maybe the route map to have toggles or overlays so you could see radar, turbulence potential/reports.

The airport weather is using industry jargon, like 29184Z, which means nothing to this audience.  Simplfy.  

Aircaraft info should be part of the top Airline card.

NOTAM's, not sure what any of that means, so it needs to be translated.

All cards should defalut to open and have the ability to be moved around.

Add more cards that you think would be worthwhile.

## Assistant

_[tool: dc_write]_

_[tool: ready_for_verification]_

Updated: route map now has Radar/Turbulence/Pilot-reports toggle overlays, METAR/TAF simplified to plain-English weather, aircraft info moved into the top card, NOTAMs translated to plain language, all cards default open and draggable (grip handle) to reorder, plus two new cards — Live Flight Progress and Air Traffic Delays.

