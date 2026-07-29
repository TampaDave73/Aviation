import { NextResponse } from "next/server";
import { getNotamsForAirport, hasNotamCredentials } from "@/lib/faaNotam";
import { translatePlainEnglish } from "@/lib/notamTranslate";

export const dynamic = "force-dynamic";

// POST body: { airports: [{ icao, label }] }
export async function POST(request) {
  if (!hasNotamCredentials()) {
    return NextResponse.json({ ok: false, reason: "missing_credentials" }, { status: 200 });
  }
  const body = await request.json().catch(() => null);
  const airports = body?.airports;
  if (!Array.isArray(airports) || airports.length === 0) {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }

  const perAirport = await Promise.all(
    airports.map(async (a) => {
      const result = await getNotamsForAirport(a.icao);
      if (!result.ok) return { icao: a.icao, label: a.label, available: false, reason: result.reason };
      return {
        icao: a.icao,
        label: a.label,
        available: true,
        notams: result.data.map((n) => ({
          id: n.id,
          airport: a.label,
          text: translatePlainEnglish(n),
          raw: n.rawText,
          effectiveStart: n.effectiveStart,
          effectiveEnd: n.effectiveEnd,
        })),
      };
    })
  );

  const allNotams = perAirport.flatMap((a) => (a.available ? a.notams : []));
  const anyAvailable = perAirport.some((a) => a.available);

  return NextResponse.json({
    ok: anyAvailable,
    reason: anyAvailable ? undefined : perAirport[0]?.reason,
    data: allNotams,
  });
}
