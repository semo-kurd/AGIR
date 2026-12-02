import { NextResponse } from "next/server";
import { createJob } from "@/lib/jobs";
import { friendlyError } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 900;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const job = createJob({
      url: String(body?.url || ""),
      quality: body?.quality ? String(body.quality) : "best",
      compat: Boolean(body?.compat),
    });
    return NextResponse.json(job, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const friendly = friendlyError(error);
    return NextResponse.json({ error: friendly.message, errorCode: friendly.code }, { status: friendly.status });
  }
}
