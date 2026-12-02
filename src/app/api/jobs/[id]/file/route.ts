import { NextResponse } from "next/server";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { getJob, getJobFile, markDownloaded } from "@/lib/jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 900;

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  const job = getJob(id);
  if (!job) return NextResponse.json({ error: "انتهت صلاحية الملف. أعد التحميل من جديد.", errorCode: "SESSION_EXPIRED" }, { status: 404 });

  const file = getJobFile(id);
  if (!file) {
    return NextResponse.json(
      {
        error: job.status === "running" ? "الملف ما زال قيد التجهيز." : "الملف غير متاح. أعد المحاولة.",
        errorCode: "JOB_NOT_READY",
      },
      { status: 409 },
    );
  }

  try {
    const info = await stat(file.filePath);
    const stream = createReadStream(file.filePath);
    stream.on("close", () => markDownloaded(id));
    stream.on("error", () => markDownloaded(id));

    const asciiFallback = `nazzil.${file.fileName.split(".").pop() || "mp4"}`;
    // RFC 5987: '()*! must be percent encoded or browsers drop the header
    const encoded = encodeURIComponent(file.fileName).replace(
      /['()*!]/g,
      (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
    );

    return new Response(Readable.toWeb(stream) as ReadableStream<Uint8Array>, {
      headers: {
        "Content-Type": file.contentType,
        "Content-Length": String(info.size),
        "Content-Disposition": `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encoded}`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "تعذر قراءة الملف المؤقت. أعد التحميل.", errorCode: "FILE_GONE" }, { status: 410 });
  }
}
