import { NextResponse } from "next/server";
import { getTurbulenceGairmets, getAirSigmets } from "@/lib/aviationWeather";
import { classifyRouteTurbulence } from "@/lib/turbulence";

export const dynamic = "force-dynamic";

// POST body: { waypoints: [{ code, lat, lon }] }
export async function POST(request) {
  const body = await request.json().catch(() => null);
  const waypoints = body?.waypoints;
  if (!Array.isArray(waypoints) || waypoints.length < 2) {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }

  const [gairmetResult, airsigmetResult] = await Promise.all([getTurbulenceGairmets(), getAirSigmets()]);

  if (!gairmetResult.ok && !airsigmetResult.ok) {
    return NextResponse.json({ ok: false, reason: "upstream_error" }, { status: 200 });
  }

  const segments = classifyRouteTurbulence(
    waypoints,
    gairmetResult.ok ? gairmetResult.data : [],
    airsigmetResult.ok ? airsigmetResult.data : []
  );

  return NextResponse.json({ ok: true, data: segments });
}
