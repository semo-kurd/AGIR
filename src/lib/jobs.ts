import { spawn, type ChildProcess } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtemp, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  BASE_ARGS,
  PROGRESS_ARGS,
  friendlyError,
  formatArguments,
  normalizeQuality,
  runtimeArgs,
  validateMediaUrl,
  type Platform,
} from "./media";

export type JobStatus = "queued" | "running" | "ready" | "error" | "canceled";
export type JobStage = "queued" | "preparing" | "downloading" | "merging" | "converting" | "finalizing" | "done";

export interface JobView {
  id: string;
  status: JobStatus;
  stage: JobStage;
  progress: number;
  speed: string | null;
  eta: string | null;
  downloaded: string | null;
  total: string | null;
  title: string | null;
  fileName: string | null;
  fileSize: number | null;
  error: string | null;
  errorCode: string | null;
  attempt: number;
  createdAt: number;
  updatedAt: number;
}

interface Job extends JobView {
  url: string;
  platform: Platform;
  quality: string;
  compat: boolean;
  workDir: string | null;
  filePath: string | null;
  contentType: string | null;
  child: ChildProcess | null;
  downloadedAt: number | null;
}

const MAX_CONCURRENT = Number(process.env.NAZZIL_CONCURRENCY || 3);
const JOB_TTL_MS = 45 * 60_000;
const FILE_TTL_MS = 10 * 60_000;

const jobs = new Map<string, Job>();
const queue: string[] = [];
let running = 0;

function contentTypeFor(extension: string): string {
  const types: Record<string, string> = {
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mkv": "video/x-matroska",
    ".mov": "video/quicktime",
    ".m4a": "audio/mp4",
    ".mp3": "audio/mpeg",
    ".opus": "audio/ogg",
    ".ogg": "audio/ogg",
    ".jpg": "image/jpeg",
  };
  return types[extension.toLowerCase()] || "application/octet-stream";
}

export function toView(job: Job): JobView {
  return {
    id: job.id,
    status: job.status,
    stage: job.stage,
    progress: job.progress,
    speed: job.speed,
    eta: job.eta,
    downloaded: job.downloaded,
    total: job.total,
    title: job.title,
    fileName: job.fileName,
    fileSize: job.fileSize,
    error: job.error,
    errorCode: job.errorCode,
    attempt: job.attempt,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
}

export function getJob(id: string): JobView | null {
  const job = jobs.get(id);
  return job ? toView(job) : null;
}

export function getJobFile(id: string) {
  const job = jobs.get(id);
  if (!job || job.status !== "ready" || !job.filePath) return null;
  return { filePath: job.filePath, fileName: job.fileName || "video.mp4", contentType: job.contentType || "application/octet-stream", size: job.fileSize || 0 };
}

export function createJob(input: { url: string; quality?: string | null; compat?: boolean }): JobView {
  const { url, platform } = validateMediaUrl(String(input.url || ""));
  const now = Date.now();

  if (jobs.size >= 40) throw new Error("TOO_MANY_JOBS");

  const job: Job = {
    id: randomUUID(),
    status: "queued",
    stage: "queued",
    progress: 0,
    speed: null,
    eta: null,
    downloaded: null,
    total: null,
    title: null,
    fileName: null,
    fileSize: null,
    error: null,
    errorCode: null,
    attempt: 0,
    createdAt: now,
    updatedAt: now,
    url,
    platform,
    quality: normalizeQuality(input.quality),
    compat: Boolean(input.compat),
    workDir: null,
    filePath: null,
    contentType: null,
    child: null,
    downloadedAt: null,
  };

  jobs.set(job.id, job);
  queue.push(job.id);
  pump();
  return toView(job);
}

export function cancelJob(id: string): JobView | null {
  const job = jobs.get(id);
  if (!job) return null;
  // Finished or failed jobs stay available so the file is not thrown away.
  if (job.status === "ready" || job.status === "error" || job.status === "canceled") return toView(job);

  const queueIndex = queue.indexOf(id);
  if (queueIndex >= 0) queue.splice(queueIndex, 1);

  job.child?.kill("SIGKILL");
  job.status = "canceled";
  job.stage = "done";
  job.error = "تم إلغاء التحميل.";
  job.errorCode = "CANCELED";
  job.updatedAt = Date.now();
  void cleanupFiles(job);
  return toView(job);
}

export function markDownloaded(id: string) {
  const job = jobs.get(id);
  if (job) job.downloadedAt = Date.now();
}

function pump() {
  while (running < MAX_CONCURRENT && queue.length > 0) {
    const id = queue.shift();
    if (!id) break;
    const job = jobs.get(id);
    if (!job || job.status !== "queued") continue;
    running++;
    void runJob(job).finally(() => {
      running--;
      pump();
    });
  }
}

function parseProgressLine(line: string, job: Job) {
  // PROG|percent|speed|eta|total_estimate|downloaded
  const match = /^PROG\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)/.exec(line.trim());
  if (!match) return;
  const percent = Number.parseFloat(match[1].replace("%", "").trim());
  if (Number.isFinite(percent)) job.progress = Math.max(0, Math.min(100, percent));
  const speed = match[2].trim();
  const eta = match[3].trim();
  const total = match[4].trim();
  const downloaded = match[5].trim();
  job.speed = speed && speed !== "NA" ? speed : null;
  job.eta = eta && eta !== "NA" ? eta : null;
  job.total = total && total !== "NA" ? total : null;
  job.downloaded = downloaded && downloaded !== "NA" ? downloaded : null;
  job.stage = "downloading";
  job.updatedAt = Date.now();
}

function trackStage(line: string, job: Job) {
  if (/\[Merger\]/.test(line)) {
    job.stage = "merging";
    job.progress = Math.max(job.progress, 92);
  } else if (/\[ExtractAudio\]|\[VideoConvertor\]|\[VideoRemuxer\]|\[FixupM3u8\]/.test(line)) {
    job.stage = "converting";
    job.progress = Math.max(job.progress, 94);
  } else if (/\[Metadata\]|\[EmbedThumbnail\]|\[MoveFiles\]|\[VideoThumbnailConvertor\]/.test(line)) {
    job.stage = "finalizing";
  } else if (/^\[download\] Destination:/.test(line)) {
    job.stage = "downloading";
  } else if (/Extracting URL|Downloading webpage|Downloading .*API JSON|^\[youtube\]|^\[tiktok\]|^\[instagram\]|^\[facebook\]|^\[generic\]/.test(line)) {
    if (job.stage === "queued" || job.stage === "preparing") job.stage = "preparing";
  }
  job.updatedAt = Date.now();
}

async function runJob(job: Job) {
  let workDir: string | null = null;

  try {
    job.status = "running";
    job.stage = "preparing";
    job.progress = 1;
    job.error = null;
    job.updatedAt = Date.now();

    workDir = await mkdtemp(path.join(tmpdir(), "nazzil-job-"));
    job.workDir = workDir;

    const args = [
      ...formatArguments(job.quality, job.compat),
      ...BASE_ARGS,
      ...runtimeArgs(),
      ...PROGRESS_ARGS,
      "--no-mtime",
      "--concurrent-fragments",
      "4",
      // ranged requests avoid YouTube's per-connection throttling
      ...(job.platform === "youtube" ? ["--http-chunk-size", "10M"] : []),
      "--trim-filenames",
      "180",
      "--print-to-file",
      "after_move:filepath",
      path.join(workDir, ".final-path"),
      "-o",
      path.join(workDir, "%(title).120s [%(id)s].%(ext)s"),
    ];

    await new Promise<void>((resolve, reject) => {
      const child = spawn(process.env.YTDLP_PATH || "yt-dlp", [...args, job.url], {
        env: { ...process.env, PYTHONIOENCODING: "utf-8" },
        stdio: ["ignore", "pipe", "pipe"],
      });
      job.child = child;

      let buffer = "";
      let stderr = "";

      const handleLine = (line: string) => {
        if (!line.trim()) return;
        if (line.startsWith("PROG|")) parseProgressLine(line, job);
        else trackStage(line, job);
      };

      child.stdout.on("data", (chunk: Buffer) => {
        buffer += chunk.toString("utf8");
        const parts = buffer.split("\n");
        buffer = parts.pop() || "";
        for (const line of parts) handleLine(line);
      });
      child.stderr.on("data", (chunk: Buffer) => {
        const text = chunk.toString("utf8");
        stderr = (stderr + text).slice(-8000);
        for (const line of text.split("\n")) handleLine(line);
      });
      child.on("error", (error) => reject(error));
      child.on("close", (code) => {
        job.child = null;
        if (code === 0) resolve();
        else {
          const error = new Error("YTDLP_FAILED") as Error & { details?: string };
          error.details = stderr;
          reject(error);
        }
      });
    });

    if ((job.status as JobStatus) === "canceled") return;

    job.stage = "finalizing";
    job.progress = 97;

    const files = await readdir(workDir);
    const candidates = await Promise.all(
      files
        .filter((file) => !file.startsWith(".") && !file.endsWith(".part") && !file.endsWith(".ytdl"))
        .map(async (file) => {
          const filePath = path.join(workDir!, file);
          const info = await stat(filePath);
          return { filePath, file, size: info.size, isFile: info.isFile() };
        }),
    );
    const result = candidates.filter((item) => item.isFile && item.size > 1024).sort((a, b) => b.size - a.size)[0];
    if (!result) throw new Error("OUTPUT_NOT_FOUND");

    job.filePath = result.filePath;
    job.fileName = result.file.replace(/[\r\n"]/g, "");
    job.contentType = contentTypeFor(path.extname(result.file));
    job.fileSize = result.size;
    job.progress = 100;
    job.status = "ready";
    job.stage = "done";
    job.updatedAt = Date.now();
  } catch (caught) {
    const friendly = friendlyError(caught);
    if ((job.status as JobStatus) !== "canceled") {
      job.status = "error";
      job.stage = "done";
      job.error = friendly.message;
      job.errorCode = friendly.code;
    }
    job.updatedAt = Date.now();
    if (workDir) await rm(workDir, { recursive: true, force: true }).catch(() => undefined);
    job.workDir = null;
    if ((job.status as JobStatus) === "error" && friendly.status === 403) {
      job.error = `${friendly.message}\nملاحظة: يمكنك تفعيل cookies أو بروكسي من إعدادات الخادم ثم إعادة المحاولة.`;
    }
  }
}

async function cleanupFiles(job: Job) {
  if (job.workDir) {
    await rm(job.workDir, { recursive: true, force: true }).catch(() => undefined);
    job.workDir = null;
  }
  job.filePath = null;
}

const sweeper = setInterval(() => {
  const now = Date.now();
  for (const [id, job] of jobs) {
    const age = now - job.createdAt;
    const downloadedAge = job.downloadedAt ? now - job.downloadedAt : 0;
    const expired = age > JOB_TTL_MS;
    const fileExpired = job.status === "ready" && downloadedAge > FILE_TTL_MS;
    const idleExpired = job.stage === "done" && now - job.updatedAt > FILE_TTL_MS;

    if (expired || fileExpired || idleExpired) {
      void cleanupFiles(job);
      if (job.child) job.child.kill("SIGKILL");
      jobs.delete(id);
    }
  }
}, 60_000);
sweeper.unref?.();
