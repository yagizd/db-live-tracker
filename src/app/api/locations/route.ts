import { NextRequest, NextResponse } from "next/server";
import { searchLocations } from "@/lib/db-api";

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("query") ?? "";
  if (!query) return NextResponse.json([], { status: 200 });

  try {
    const stops = await searchLocations(query);
    return NextResponse.json(stops);
  } catch {
    return NextResponse.json({ error: "Upstream DB API failed" }, { status: 502 });
  }
}
