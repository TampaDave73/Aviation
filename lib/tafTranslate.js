// Summarizes a TAF's forecast change periods into one plain-English "what's coming" sentence,
// e.g. "Overnight, a chance of thunderstorms builds in with gusty winds up to 20 mph."
import { translateMetar } from "./metarTranslate";

function timeOfDayLabel(dateIso, timezone) {
  try {
    const hour = Number(
      new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: timezone }).format(
        new Date(dateIso)
      )
    );
    if (hour >= 5 && hour < 12) return "this morning";
    if (hour >= 12 && hour < 17) return "this afternoon";
    if (hour >= 17 && hour < 21) return "this evening";
    return "overnight";
  } catch {
    return "later";
  }
}

function ktToMph(kt) {
  return Math.round(kt * 1.15078);
}

function significance(period) {
  let score = 0;
  if (period.wxString) score += 3;
  if (period.windGustKt) score += 2;
  if (period.visibilityStatuteMi != null && period.visibilityStatuteMi < 3) score += 1;
  if (period.changeIndicator === "TEMPO") score += 1;
  return score;
}

// `periods` — normalized array from parseTafPeriods below. `timezone` — IANA tz for the airport.
export function summarizeTafTrend(periods, timezone) {
  if (!periods || periods.length === 0) return null;
  const upcoming = periods.filter((p) => p.wxString || p.windGustKt);
  if (upcoming.length === 0) return null;

  const best = upcoming.sort((a, b) => significance(b) - significance(a))[0];
  const when = timeOfDayLabel(best.fromIso, timezone);

  const parts = [];
  if (best.wxString) {
    const wx = translateMetar(best.wxString);
    if (wx) parts.push(`a chance of ${stripTrailingPeriod(wx).toLowerCase()}`);
  }
  if (best.windGustKt) parts.push(`gusty winds up to ${ktToMph(best.windGustKt)} mph`);

  if (parts.length === 0) return null;
  return `${capitalize(when)}, ${parts.join(" with ")}.`;
}

function stripTrailingPeriod(s) {
  return s.endsWith(".") ? s.slice(0, -1) : s;
}
function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Converts aviationweather.gov's raw TAF JSON forecast array into a simpler shape.
export function parseTafPeriods(tafJson) {
  const fcsts = tafJson?.fcsts || tafJson?.forecast || [];
  return fcsts.map((f) => ({
    fromIso: f.fcst_time_from ? new Date(f.fcst_time_from * 1000).toISOString() : null,
    toIso: f.fcst_time_to ? new Date(f.fcst_time_to * 1000).toISOString() : null,
    changeIndicator: f.change_indicator || null,
    windGustKt: f.wind_gust_kt || null,
    visibilityStatuteMi: f.visibility_statute_mi ?? null,
    wxString: f.wx_string || null,
  }));
}
