import { NextRequest, NextResponse } from "next/server";
import { SAAVNX_BASE } from "@/lib/saavnx/config";

export const runtime = "nodejs";

/** Proxy server-side ke SaavnX: menghindari CORS, tanpa kredensial sensitif di klien. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: pathSegments } = await params;
  const path = "/" + pathSegments.map(encodeURIComponent).join("/");
  const search = new URL(req.url).searchParams;
  search.delete("_");
  const qs = search.toString();
  const target = `${SAAVNX_BASE}${path}${qs ? `?${qs}` : ""}`;
  try {
    const upstream = await fetch(target, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(15000),
    });
    const body = await upstream.text();
    return new NextResponse(body, {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "application/json",
        "Cache-Control": upstream.ok ? "public, s-maxage=60, stale-while-revalidate=300" : "no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "upstream_unreachable" }, { status: 502 });
  }
}
