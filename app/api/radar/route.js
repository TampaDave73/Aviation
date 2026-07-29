import { NextResponse } from "next/server";
import { getRadarFrames } from "@/lib/rainviewer";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await getRadarFrames();
  return NextResponse.json(result, { status: 200 });
}
