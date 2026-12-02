import { NextResponse } from "next/server";
import { cancelJob, getJob } from "@/lib/jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  const job = getJob(id);
  if (!job) return NextResponse.json({ error: "الجلسة غير موجودة أو انتهت.", errorCode: "SESSION_EXPIRED" }, { status: 404 });
  return NextResponse.json(job, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;
  const job = cancelJob(id);
  if (!job) return NextResponse.json({ error: "الجلسة غير موجودة أو انتهت.", errorCode: "SESSION_EXPIRED" }, { status: 404 });
  return NextResponse.json(job, { headers: { "Cache-Control": "no-store" } });
}
