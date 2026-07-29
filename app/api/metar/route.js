import { NextResponse } from "next/server";
import { getMetars, getTafs } from "@/lib/aviationWeather";
import { translateMetar } from "@/lib/metarTranslate";
import { summarizeTafTrend, parseTafPeriods } from "@/lib/tafTranslate";

export const dynamic = "force-dynamic";

// POST body: { airports: [{ icao, label, timezone }] }
export async function POST(request) {
  const body = await request.json().catch(() => null);
  const airports = body?.airports;
  if (!Array.isArray(airports) || airports.length === 0) {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }

  const codes = airports.map((a) => a.icao);
  const [metarResult, tafResult] = await Promise.all([getMetars(codes), getTafs(codes)]);

  if (!metarResult.ok) {
    return NextResponse.json({ ok: false, reason: metarResult.reason || "upstream_error" }, { status: 200 });
  }

  const metarByIcao = {};
  for (const m of metarResult.data || []) {
    metarByIcao[m.icaoId || m.icao_id || m.station_id] = m;
  }
  const tafByIcao = {};
  if (tafResult.ok) {
    for (const t of tafResult.data || []) {
      tafByIcao[t.icaoId || t.icao_id || t.station_id] = t;
    }
  }

  const data = airports.map((a) => {
    const m = metarByIcao[a.icao];
    const t = tafByIcao[a.icao];
    const rawMetar = m?.rawOb || m?.raw_text || null;
    let tafTrend = null;
    if (t) {
      const periods = parseTafPeriods(t);
      tafTrend = summarizeTafTrend(periods, a.timezone);
    }
    return {
      icao: a.icao,
      label: a.label,
      available: Boolean(m),
      plainConditions: rawMetar ? translateMetar(rawMetar) : null,
      tafTrend,
      tempC: m?.temp ?? null,
      observedAt: m?.reportTime || m?.obsTime || null,
      raw: rawMetar,
    };
  });

  return NextResponse.json({ ok: true, data });
}
