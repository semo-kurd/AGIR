import { NextResponse } from "next/server";
import { createReadStream } from "node:fs";
import { mkdtemp, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { BASE_ARGS, formatArguments, friendlyError, normalizeQuality, runYtDlpSmart, runtimeArgs, validateMediaUrl } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 900;

function contentType(extension: string): string {
  const types: Record<string, string> = {
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mkv": "video/x-matroska",
    ".mov": "video/quicktime",
    ".mp3": "audio/mpeg",
    ".m4a": "audio/mp4",
    ".ogg": "audio/ogg",
    ".opus": "audio/ogg",
  };
  return types[extension.toLowerCase()] || "application/octet-stream";
}

export async function GET(request: Request) {
  let workDir: string | null = null;

  try {
    const { searchParams } = new URL(request.url);
    const rawUrl = searchParams.get("url") || "";
    const requestedQuality = searchParams.get("quality") || "best";
    const quality = normalizeQuality(requestedQuality);
    const { url, platform } = validateMediaUrl(rawUrl);

    workDir = await mkdtemp(path.join(tmpdir(), "nazzil-"));
    const outputTemplate = path.join(workDir, "%(title).100s [%(id)s].%(ext)s");

    await runYtDlpSmart(
      [
        ...formatArguments(quality),
        ...BASE_ARGS,
        ...runtimeArgs(),
        "--no-progress",
        "--no-mtime",
        "--fragment-retries",
        "3",
        "--concurrent-fragments",
        "4",
        "--trim-filenames",
        "180",
        "-o",
        outputTemplate,
      ],
      url,
      15 * 60_000,
      platform,
    );

    const files = await readdir(workDir);
    const candidates = await Promise.all(
      files
        .filter((file) => !file.endsWith(".part") && !file.endsWith(".ytdl"))
        .map(async (file) => {
          const filePath = path.join(workDir!, file);
          const fileStat = await stat(filePath);
          return { filePath, file, size: fileStat.size, isFile: fileStat.isFile() };
        }),
    );
    const result = candidates
      .filter((item) => item.isFile && item.size > 0)
      .sort((a, b) => b.size - a.size)[0];

    if (!result) throw new Error("OUTPUT_NOT_FOUND");

    const extension = path.extname(result.file);
    const downloadName = result.file.replace(/[\r\n"]/g, "");
    const asciiFallback = `nazzil-${quality === "audio" ? "audio" : "video"}${extension}`;
    // RFC 5987: '()*! must be percent-encoded or browsers discard the whole header
    const encodedName = encodeURIComponent(downloadName).replace(
      /['()*!]/g,
      (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
    );
    const cleanupDir = workDir;

    const nodeStream = createReadStream(result.filePath);
    nodeStream.on("close", () => {
      void rm(cleanupDir, { recursive: true, force: true });
    });
    nodeStream.on("error", () => {
      void rm(cleanupDir, { recursive: true, force: true });
    });

    const webStream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;
    return new Response(webStream, {
      headers: {
        "Content-Type": contentType(extension),
        "Content-Length": String(result.size),
        "Content-Disposition": `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodedName}`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (workDir) await rm(workDir, { recursive: true, force: true }).catch(() => undefined);
    const friendly = friendlyError(error);
    return NextResponse.json({ error: friendly.message, errorCode: friendly.code }, { status: friendly.status });
  }
}