import { NextRequest, NextResponse } from "next/server";
import { getDepartures } from "@/lib/db-api";

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const stopId = p.get("stopId") ?? "";
  if (!stopId) return NextResponse.json({ error: "stopId required" }, { status: 400 });

  const mode = (p.get("mode") === "arrivals" ? "arrivals" : "departures") as "departures" | "arrivals";
  const opts = {
    suburban: p.get("suburban") !== "false",
    subway:   p.get("subway")   !== "false",
    regional: p.get("regional") !== "false",
    bus:      p.get("bus")      === "true",
    mode,
  };

  try {
    const departures = await getDepartures(stopId, opts);
    return NextResponse.json(departures);
  } catch {
    return NextResponse.json({ error: "Upstream DB API failed" }, { status: 502 });
  }
}
