const EARTH_RADIUS_MI = 3958.8;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

function toDeg(rad) {
  return (rad * 180) / Math.PI;
}

// Great-circle distance in statute miles.
export function haversineMiles(lat1, lon1, lat2, lon2) {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return EARTH_RADIUS_MI * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Point at `fraction` (0-1) along the great-circle path from (lat1,lon1) to (lat2,lon2).
export function greatCircleIntermediate(lat1, lon1, lat2, lon2, fraction) {
  const phi1 = toRad(lat1);
  const lambda1 = toRad(lon1);
  const phi2 = toRad(lat2);
  const lambda2 = toRad(lon2);

  const d =
    2 *
    Math.asin(
      Math.sqrt(
        Math.sin((phi2 - phi1) / 2) ** 2 +
          Math.cos(phi1) * Math.cos(phi2) * Math.sin((lambda2 - lambda1) / 2) ** 2
      )
    );
  if (d === 0) return { lat: lat1, lon: lon1 };

  const A = Math.sin((1 - fraction) * d) / Math.sin(d);
  const B = Math.sin(fraction * d) / Math.sin(d);
  const x = A * Math.cos(phi1) * Math.cos(lambda1) + B * Math.cos(phi2) * Math.cos(lambda2);
  const y = A * Math.cos(phi1) * Math.sin(lambda1) + B * Math.cos(phi2) * Math.sin(lambda2);
  const z = A * Math.sin(phi1) + B * Math.sin(phi2);

  const phi3 = Math.atan2(z, Math.sqrt(x * x + y * y));
  const lambda3 = Math.atan2(y, x);
  return { lat: toDeg(phi3), lon: toDeg(lambda3) };
}

export function routePoints(origin, destination, count = 6) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    const fraction = i / (count - 1);
    const { lat, lon } = greatCircleIntermediate(
      origin.lat,
      origin.lon,
      destination.lat,
      destination.lon,
      fraction
    );
    pts.push({ lat, lon, fraction });
  }
  return pts;
}

// Ray-casting point-in-polygon. `polygon` is an array of [lon, lat] pairs (GeoJSON winding).
export function pointInPolygon([lon, lat], polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersects =
      yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

// Handles GeoJSON Polygon/MultiPolygon geometry.
export function pointInGeometry(lonLat, geometry) {
  if (!geometry) return false;
  if (geometry.type === "Polygon") {
    return geometry.coordinates.some((ring, idx) =>
      idx === 0 ? pointInPolygon(lonLat, ring) : false && pointInPolygon(lonLat, ring)
    );
  }
  if (geometry.type === "MultiPolygon") {
    return geometry.coordinates.some((poly) => pointInPolygon(lonLat, poly[0]));
  }
  return false;
}

export function boundingBox(points, paddingDeg = 2) {
  const lats = points.map((p) => p.lat);
  const lons = points.map((p) => p.lon);
  return {
    minLat: Math.min(...lats) - paddingDeg,
    maxLat: Math.max(...lats) + paddingDeg,
    minLon: Math.min(...lons) - paddingDeg,
    maxLon: Math.max(...lons) + paddingDeg,
  };
}
