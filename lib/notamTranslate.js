// Expands the standard ICAO/FAA NOTAM abbreviations into plain English. NOTAM text is a
// fixed, documented abbreviation set (FAA Order JO 7930.2), so this is a deterministic
// expansion + cleanup pass, not a general-purpose translator. Output is a best-effort plain-
// English rendering; the original raw text is always kept alongside it so nothing is hidden.
const ABBREVIATIONS = [
  [/\bRWY\b/g, "runway"],
  [/\bRWYS\b/g, "runways"],
  [/\bTWY\b/g, "taxiway"],
  [/\bTWYS\b/g, "taxiways"],
  [/\bAPRON\b/g, "apron"],
  [/\bTAXIING\b/g, "taxiing"],
  [/\bCLSD\b/g, "closed"],
  [/\bU\/S\b/g, "unserviceable"],
  [/\bWIP\b/g, "work in progress"],
  [/\bOBST\b/g, "obstacle"],
  [/\bOBSTN\b/g, "obstruction"],
  [/\bCRANE\b/g, "crane"],
  [/\bPSN\b/g, "position"],
  [/\bAPCH\b/g, "approach"],
  [/\bDEP\b/g, "departure"],
  [/\bDEPARTS\b/g, "departures"],
  [/\bARR\b/g, "arrival"],
  [/\bMAINT\b/g, "maintenance"],
  [/\bAVBL\b/g, "available"],
  [/\bUNAVBL\b/g, "unavailable"],
  [/\bBTN\b/g, "between"],
  [/\bDLY\b/g, "daily"],
  [/\bHR\b/g, "hour"],
  [/\bHRS\b/g, "hours"],
  [/\bMIN\b/g, "minutes"],
  [/\bEXC\b/g, "except"],
  [/\bWEF\b/g, "effective from"],
  [/\bTIL\b/g, "until"],
  [/\bPRIOR\s*PERM\b/g, "with prior permission"],
  [/\bPPR\b/g, "prior permission required"],
  [/\bNML\b/g, "normal"],
  [/\bOPS\b/g, "operations"],
  [/\bLGT\b/g, "lighting"],
  [/\bLGTS\b/g, "lights"],
  [/\bOUT OF SERVICE\b/gi, "out of service"],
  [/\bPCN\b/g, "pavement classification"],
  [/\bDECMSN\b/g, "decommissioned"],
  [/\bCTC\b/g, "contact"],
  [/\bFLW\b/g, "following"],
  [/\bIAW\b/g, "in accordance with"],
  [/\bIDENT\b/g, "identifier"],
  [/\bIFR\b/g, "instrument flight rules"],
  [/\bVFR\b/g, "visual flight rules"],
  [/\bIMC\b/g, "instrument meteorological conditions"],
  [/\bIAP\b/g, "instrument approach procedure"],
  [/\bNAVAID\b/g, "navigation aid"],
  [/\bAD\b/g, "aerodrome"],
  [/\bALS\b/g, "approach lighting system"],
  [/\bPAPI\b/g, "precision approach path indicator"],
  [/\bVASI\b/g, "visual approach slope indicator"],
  [/\bTHR\b/g, "threshold"],
  [/\bDSPLCD\b/g, "displaced"],
  [/\bELEV\b/g, "elevation"],
  [/\bFT\b/g, "ft"],
  [/\bAGL\b/g, "above ground level"],
  [/\bAMSL\b/g, "above sea level"],
  [/\bBIRD ACT\b/g, "bird activity"],
  [/\bWILDLIFE\b/g, "wildlife"],
  [/\bHAZ\b/g, "hazard"],
  [/\bVICINITY\b/g, "in the vicinity"],
];

function expandAbbreviations(text) {
  let out = text;
  for (const [pattern, replacement] of ABBREVIATIONS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

function cleanupText(text) {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (c) => c.toUpperCase());
}

// `notam` — normalized shape { rawText, airportName } from lib/faaNotam.js
export function translatePlainEnglish(notam) {
  if (!notam.rawText) return "No details provided.";
  const expanded = expandAbbreviations(notam.rawText);
  const cleaned = cleanupText(expanded);
  return cleaned.endsWith(".") ? cleaned : cleaned + ".";
}
