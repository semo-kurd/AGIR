import { NextResponse } from "next/server";
import { friendlyError, getVideoInfo } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const info = await getVideoInfo(String(body?.url || ""));
    return NextResponse.json(info, {
      headers: { "Cache-Control": "private, max-age=300" },
    });
  } catch (error) {
    const friendly = friendlyError(error);
    return NextResponse.json({ error: friendly.message, errorCode: friendly.code }, { status: friendly.status });
  }
}