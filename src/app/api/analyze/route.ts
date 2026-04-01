import { NextResponse } from "next/server";

import { runCompetitionAnalysis } from "../../../lib/analysis/run-competition-analysis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const analysis = await runCompetitionAnalysis();
  return NextResponse.json(analysis);
}

export async function POST() {
  const analysis = await runCompetitionAnalysis();
  return NextResponse.json(analysis);
}
