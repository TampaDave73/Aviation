import { NextResponse } from "next/server";
import { getFlightHistory, hasFlightAwareKey } from "@/lib/flightaware";
import { buildOtpHistory } from "@/lib/otpStats";

export const dynamic = "force-dynamic";

export async function GET(request) {
  if (!hasFlightAwareKey()) {
    return NextResponse.json({ ok: false, reason: "missing_api_key" }, { status: 200 });
  }
  const { searchParams } = new URL(request.url);
  const ident = searchParams.get("ident");
  if (!ident) {
    return NextResponse.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }

  const result = await getFlightHistory(ident, { daysBack: 30 });
  if (!result.ok) return NextResponse.json(result, { status: 200 });

  const stats = buildOtpHistory(result.data, { limit: 10 });
  return NextResponse.json({ ok: true, data: stats });
}
