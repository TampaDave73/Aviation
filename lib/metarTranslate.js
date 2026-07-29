// Translates raw METAR/TAF (aviation jargon like "14009KT 10SM FEW035 A3001") into plain,
// friendly English for a non-pilot audience. This is intentionally rule-based (no external
// translation service) since METAR/TAF grammar is a fixed, well-documented format.

const WX_PHRASES = {
  RA: "rain",
  SN: "snow",
  DZ: "drizzle",
  SG: "snow grains",
  IC: "ice crystals",
  PL: "sleet",
  GR: "hail",
  GS: "small hail",
  UP: "unknown precipitation",
  BR: "mist",
  FG: "fog",
  FU: "smoke",
  HZ: "haze",
  DU: "dust",
  SA: "sand",
  PY: "spray",
  SQ: "squalls",
  FC: "a funnel cloud",
  TS: "thunderstorms",
  SH: "showers",
  FZ: "freezing",
};

const SKY_PHRASES = {
  SKC: "clear skies",
  CLR: "clear skies",
  FEW: "a few clouds",
  SCT: "scattered clouds",
  BKN: "mostly cloudy skies",
  OVC: "overcast skies",
  VV: "sky obscured",
};

function cToF(c) {
  return Math.round((c * 9) / 5 + 32);
}

function parseWeatherToken(token) {
  let intensity = "";
  let t = token;
  if (t.startsWith("+")) {
    intensity = "heavy ";
    t = t.slice(1);
  } else if (t.startsWith("-")) {
    intensity = "light ";
    t = t.slice(1);
  }
  const parts = [];
  for (let i = 0; i < t.length; i += 2) {
    const code = t.slice(i, i + 2);
    if (WX_PHRASES[code]) parts.push(WX_PHRASES[code]);
  }
  if (parts.length === 0) return null;
  return intensity + parts.join(" ");
}

export function translateMetar(raw) {
  if (!raw) return null;
  const tokens = raw.trim().split(/\s+/);
  const sentences = [];

  let temp = null;
  let windDesc = null;
  let visDesc = null;
  let skyDesc = null;
  const wxDescs = [];

  for (const tok of tokens) {
    // Wind: dddss[g gg]KT, or calm 00000KT, or variable VRBssKT
    const windMatch = tok.match(/^(\d{3}|VRB)(\d{2,3})(G(\d{2,3}))?KT$/);
    if (windMatch) {
      const [, dir, speed, , gust] = windMatch;
      if (dir === "000" && Number(speed) === 0) {
        windDesc = "Calm winds";
      } else {
        const dirLabel = dir === "VRB" ? "variable direction" : `from ${compassLabel(Number(dir))}`;
        windDesc = `Breeze ${dirLabel} around ${ktToMph(Number(speed))} mph`;
        if (gust) windDesc += `, gusting to ${ktToMph(Number(gust))} mph`;
      }
      continue;
    }

    // Visibility: NSM (statute miles) or fractional like 1/2SM, or 9999 (meters, international)
    const visMatch = tok.match(/^(\d+)?(\s?\d\/\d)?SM$/);
    if (visMatch && tok.endsWith("SM")) {
      const visText = tok.replace("SM", "");
      const visNum = visText.includes("/") ? evalFraction(visText) : Number(visText);
      if (visNum >= 10) visDesc = "Visibility is excellent (10+ miles)";
      else if (visNum >= 5) visDesc = `Visibility is good (about ${visNum} miles)`;
      else if (visNum >= 2) visDesc = `Visibility is reduced, around ${visNum} miles`;
      else visDesc = `Visibility is low, about ${visNum} mile${visNum === 1 ? "" : "s"}`;
      continue;
    }

    // Sky condition: FEW/SCT/BKN/OVC + 3-digit hundreds-of-feet, or CLR/SKC
    const skyMatch = tok.match(/^(FEW|SCT|BKN|OVC|VV)(\d{3})?$/);
    if (skyMatch) {
      const [, cover, alt] = skyMatch;
      const phrase = SKY_PHRASES[cover] || cover;
      if (alt && (cover === "BKN" || cover === "OVC" || cover === "VV")) {
        skyDesc = `${capitalize(phrase)} around ${(Number(alt) * 100).toLocaleString()} ft`;
      } else {
        skyDesc = capitalize(phrase);
      }
      continue;
    }

    // Temperature/dewpoint: TT/DD in Celsius, M prefix means negative
    const tempMatch = tok.match(/^(M?\d{2})\/(M?\d{2})$/);
    if (tempMatch) {
      const t = Number(tempMatch[1].replace("M", "-"));
      temp = cToF(t);
      continue;
    }

    // Weather phenomena tokens (RA, -RA, +TSRA, BR, etc.)
    if (/^[+-]?(TS|SH|FZ)?([A-Z]{2}){1,3}$/.test(tok) && !skyMatch && !windMatch) {
      const phrase = parseWeatherToken(tok);
      if (phrase) wxDescs.push(phrase);
    }
  }

  if (temp !== null) sentences.push(`${temp}°F${skyDesc ? " and " + lowercaseFirst(skyDesc) : ""}.`);
  else if (skyDesc) sentences.push(`${skyDesc}.`);

  if (wxDescs.length > 0) sentences.push(`${capitalize(wxDescs.join(" and "))} in the area.`);
  if (windDesc) sentences.push(`${windDesc}.`);
  if (visDesc) sentences.push(`${visDesc}.`);

  return sentences.join(" ");
}

function ktToMph(kt) {
  return Math.round(kt * 1.15078);
}

function compassLabel(deg) {
  const dirs = [
    "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
    "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
  ];
  const labels = {
    N: "the north", NNE: "the north-northeast", NE: "the northeast", ENE: "the east-northeast",
    E: "the east", ESE: "the east-southeast", SE: "the southeast", SSE: "the south-southeast",
    S: "the south", SSW: "the south-southwest", SW: "the southwest", WSW: "the west-southwest",
    W: "the west", WNW: "the west-northwest", NW: "the northwest", NNW: "the north-northwest",
  };
  const idx = Math.round(deg / 22.5) % 16;
  return labels[dirs[idx]];
}

function evalFraction(text) {
  const trimmed = text.trim();
  if (trimmed.includes(" ")) {
    const [whole, frac] = trimmed.split(" ");
    const [n, d] = frac.split("/").map(Number);
    return Number(whole) + n / d;
  }
  if (trimmed.includes("/")) {
    const [n, d] = trimmed.split("/").map(Number);
    return n / d;
  }
  return Number(trimmed);
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function lowercaseFirst(s) {
  return s.charAt(0).toLowerCase() + s.slice(1);
}
