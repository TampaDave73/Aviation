import { NextResponse } from "next/server";
import { getAirportStatus } from "@/lib/faaAirportStatus";

export const dynamic = "force-dynamic";

// POST body: { airports: [{ iata, name }] }
export async function POST(request) {
  const body = await request.json().catch(() => null);
  const airports = body?.airports;
  if (!Array.isArray(airports) || airports.length === 0) {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }

  const results = await Promise.all(
    airports.map(async (a) => {
      const result = await getAirportStatus(a.iata);
      return { iata: a.iata, name: a.name, ...(result.ok ? { available: true, ...result.data } : { available: false, reason: result.reason }) };
    })
  );

  const groundStop = results.some((r) => r.available && r.status?.type?.toLowerCase().includes("ground stop"));

  return NextResponse.json({ ok: true, data: { airports: results, groundStop } });
}
