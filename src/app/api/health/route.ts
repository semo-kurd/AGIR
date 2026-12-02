import { NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

export const runtime = "nodejs";
const exec = promisify(execFile);

export async function GET() {
  try {
    const [{ stdout: ytdlp }, { stdout: ffmpeg }] = await Promise.all([
      exec(process.env.YTDLP_PATH || "yt-dlp", ["--version"]),
      exec(process.env.FFMPEG_PATH || "ffmpeg", ["-version"]),
    ]);
    return NextResponse.json({
      ok: true,
      ytdlp: ytdlp.trim(),
      ffmpeg: ffmpeg.split("\n")[0],
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "أدوات المعالجة غير متاحة على الخادم.", errorCode: "ENGINE_UNAVAILABLE" },
      { status: 503 },
    );
  }
}