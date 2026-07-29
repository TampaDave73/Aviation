import { NextResponse } from "next/server";
import { getPireps } from "@/lib/aviationWeather";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const minLat = Number(searchParams.get("minLat"));
  const minLon = Number(searchParams.get("minLon"));
  const maxLat = Number(searchParams.get("maxLat"));
  const maxLon = Number(searchParams.get("maxLon"));
  if ([minLat, minLon, maxLat, maxLon].some(Number.isNaN)) {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }

  const result = await getPireps({ minLat, minLon, maxLat, maxLon });
  if (!result.ok) return NextResponse.json(result, { status: 200 });

  const pins = (result.data || [])
    .filter((p) => p.lat != null && p.lon != null)
    .map((p) => ({
      lat: p.lat,
      lon: p.lon,
      altitudeFt: p.fltLevel ? p.fltLevel * 100 : null,
      aircraftType: p.acType || null,
      report: p.turbCondition || p.rawOb || p.raw_text || null,
      observedAt: p.obsTime || p.reportTime || null,
    }));

  return NextResponse.json({ ok: true, data: pins });
}
