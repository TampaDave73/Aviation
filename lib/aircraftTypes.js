// Small reference table mapping ICAO aircraft type codes (as returned by FlightAware AeroAPI's
// `aircraft_type` field) to a friendly name and a *typical* configuration for that type.
// These "typical" figures are industry-general references, not a lookup of the specific tail
// number's real cabin — the UI must label them as such. Real per-flight seat counts come from
// AeroAPI's seats_cabin_* fields when the airline publishes them, and take priority when present.
export const AIRCRAFT_TYPES = {
  B738: { name: "Boeing 737-800", typicalSeats: 160, typicalCruiseKt: 453 },
  B739: { name: "Boeing 737-900", typicalSeats: 178, typicalCruiseKt: 453 },
  B37M: { name: "Boeing 737 MAX 8", typicalSeats: 172, typicalCruiseKt: 453 },
  B38M: { name: "Boeing 737 MAX 8", typicalSeats: 172, typicalCruiseKt: 453 },
  B39M: { name: "Boeing 737 MAX 9", typicalSeats: 178, typicalCruiseKt: 453 },
  B752: { name: "Boeing 757-200", typicalSeats: 180, typicalCruiseKt: 459 },
  B763: { name: "Boeing 767-300", typicalSeats: 216, typicalCruiseKt: 459 },
  B772: { name: "Boeing 777-200", typicalSeats: 269, typicalCruiseKt: 490 },
  B77W: { name: "Boeing 777-300ER", typicalSeats: 304, typicalCruiseKt: 490 },
  B788: { name: "Boeing 787-8", typicalSeats: 242, typicalCruiseKt: 488 },
  B789: { name: "Boeing 787-9", typicalSeats: 290, typicalCruiseKt: 488 },
  A319: { name: "Airbus A319", typicalSeats: 128, typicalCruiseKt: 447 },
  A320: { name: "Airbus A320", typicalSeats: 150, typicalCruiseKt: 447 },
  A321: { name: "Airbus A321", typicalSeats: 196, typicalCruiseKt: 447 },
  A20N: { name: "Airbus A320neo", typicalSeats: 150, typicalCruiseKt: 447 },
  A21N: { name: "Airbus A321neo", typicalSeats: 196, typicalCruiseKt: 447 },
  A332: { name: "Airbus A330-200", typicalSeats: 253, typicalCruiseKt: 470 },
  A333: { name: "Airbus A330-300", typicalSeats: 277, typicalCruiseKt: 470 },
  A339: { name: "Airbus A330-900", typicalSeats: 287, typicalCruiseKt: 470 },
  A350: { name: "Airbus A350-900", typicalSeats: 300, typicalCruiseKt: 488 },
  E75L: { name: "Embraer E175", typicalSeats: 76, typicalCruiseKt: 424 },
  E170: { name: "Embraer E170", typicalSeats: 72, typicalCruiseKt: 424 },
  CRJ9: { name: "Bombardier CRJ-900", typicalSeats: 76, typicalCruiseKt: 424 },
  CRJ7: { name: "Bombardier CRJ-700", typicalSeats: 65, typicalCruiseKt: 424 },
};

export function describeAircraftType(icaoCode) {
  if (!icaoCode) return null;
  const entry = AIRCRAFT_TYPES[icaoCode.toUpperCase()];
  return entry ? { icaoCode: icaoCode.toUpperCase(), ...entry } : { icaoCode: icaoCode.toUpperCase(), name: icaoCode.toUpperCase(), typicalSeats: null, typicalCruiseKt: null };
}
