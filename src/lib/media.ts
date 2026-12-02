import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

export type Platform = "youtube" | "instagram" | "facebook" | "tiktok" | "other";

export interface VideoInfo {
  id: string;
  title: string;
  thumbnail: string | null;
  duration: number | null;
  uploader: string | null;
  viewCount: number | null;
  likeCount: number | null;
  platform: Platform;
  qualities: number[];
  webpageUrl: string;
}

const PLATFORM_DOMAINS: Record<Exclude<Platform, "other">, string[]> = {
  youtube: ["youtube.com", "youtu.be", "youtube-nocookie.com", "music.youtube.com"],
  instagram: ["instagram.com", "instagr.am"],
  facebook: ["facebook.com", "fb.watch", "fb.com", "fb.me"],
  tiktok: ["tiktok.com", "tiktokv.com", "vt.tiktok.com"],
};

/** Extra networks handled by yt-dlp, exposed so the tool is not limited to four sites. */
const OTHER_DOMAINS = [
  "twitter.com",
  "x.com",
  "threads.net",
  "snapchat.com",
  "reddit.com",
  "vimeo.com",
  "dailymotion.com",
  "pinterest.com",
  "linkedin.com",
  "twitch.tv",
  "clips.twitch.tv",
  "soundcloud.com",
  "tumblr.com",
  "vk.com",
  "ok.ru",
  "bilibili.com",
  "rumble.com",
  "streamable.com",
  "bitchute.com",
  "odysee.com",
  "imgur.com",
  "9gag.com",
  "likee.video",
  "kwai.com",
  "triller.co",
  "vimeo.com",
  "nicovideo.jp",
  "weibo.com",
  "douyin.com",
];

export function detectPlatform(hostname: string): Platform | null {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  for (const [platform, domains] of Object.entries(PLATFORM_DOMAINS)) {
    if (domains.some((domain) => host === domain || host.endsWith(`.${domain}`))) {
      return platform as Platform;
    }
  }
  if (OTHER_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`))) return "other";
  return null;
}

/** Blocks loopback/private hosts so the API cannot be used to scan the local network. */
function isPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (["localhost", "127.0.0.1", "0.0.0.0", "::1", "[::1]"].includes(host)) return true;
  if (host.endsWith(".local") || host.endsWith(".internal")) return true;
  if (/^(10|127)\./.test(host)) return true;
  if (/^192\.168\./.test(host)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return true;
  if (/^169\.254\./.test(host)) return true;
  return false;
}

export function validateMediaUrl(value: string): { url: string; platform: Platform } {
  if (!value || value.length > 2048) throw new Error("INVALID_URL");

  let parsed: URL;
  try {
    parsed = new URL(value.trim());
  } catch {
    throw new Error("INVALID_URL");
  }

  if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) {
    throw new Error("INVALID_URL");
  }
  if (isPrivateHost(parsed.hostname)) throw new Error("INVALID_URL");

  const platform = detectPlatform(parsed.hostname);
  if (!platform) throw new Error("UNSUPPORTED_PLATFORM");

  parsed.hash = "";
  return { url: parsed.toString(), platform };
}

function ytdlpPath(): string {
  return process.env.YTDLP_PATH || "yt-dlp";
}

let cachedCookiePath: string | null = null;

/**
 * Optional authentication. Cookies unlock age-gated posts and avoid the
 * "confirm you are not a bot" wall that datacenter IPs often hit.
 *  - YTDLP_COOKIES_FILE: path to a Netscape cookies.txt
 *  - YTDLP_COOKIES / YTDLP_COOKIES_BASE64: inline cookie file contents
 *  - YTDLP_COOKIES_FROM_BROWSER: chrome | firefox | edge | brave | safari (local use)
 */
export function cookieArgs(): string[] {
  const configuredPath = process.env.YTDLP_COOKIES_FILE;
  if (configuredPath && existsSync(configuredPath)) return ["--cookies", configuredPath];

  const localPath = path.join(process.cwd(), "cookies.txt");
  if (existsSync(localPath)) return ["--cookies", localPath];

  if (cachedCookiePath && existsSync(cachedCookiePath)) return ["--cookies", cachedCookiePath];

  const raw = process.env.YTDLP_COOKIES_BASE64
    ? Buffer.from(process.env.YTDLP_COOKIES_BASE64, "base64").toString("utf8")
    : process.env.YTDLP_COOKIES || "";

  if (raw.trim()) {
    const dir = mkdtempSync(path.join(tmpdir(), "nazzil-cookies-"));
    const file = path.join(dir, "cookies.txt");
    writeFileSync(file, raw, { mode: 0o600 });
    cachedCookiePath = file;
    return ["--cookies", file];
  }

  const browser = (process.env.YTDLP_COOKIES_FROM_BROWSER || "").trim();
  if (browser) return ["--cookies-from-browser", browser];

  return [];
}

/** Optional outbound proxy(ies). Multiple values are separated by commas. */
export function proxyArgs(): string[] {
  const proxy = (process.env.YTDLP_PROXY || "").trim();
  if (!proxy) return [];
  const first = proxy.split(",")[0].trim();
  return first ? ["--proxy", first] : [];
}

export function runtimeArgs(): string[] {
  return [...proxyArgs(), ...cookieArgs()];
}

export const COOKIES_ENABLED = () => cookieArgs().length > 0;

/**
 * Shared arguments tuned for stubborn sources: long socket timeouts, many
 * retries, geo-bypass and IPv4 fallback for hosts with broken IPv6.
 */
export const BASE_ARGS = [
  "--no-warnings",
  "--no-playlist",
  "--no-cache-dir",
  "--ignore-config",
  "--socket-timeout",
  "30",
  "--retries",
  "10",
  "--fragment-retries",
  "20",
  "--extractor-retries",
  "3",
  "--geo-bypass",
];

export const PROGRESS_ARGS = [
  "--newline",
  "--progress",
  "--progress-template",
  "download:PROG|%(progress._percent_str)s|%(progress._speed_str)s|%(progress._eta_str)s|%(progress._total_bytes_estimate_str)s|%(progress._downloaded_bytes_str)s",
];

export function runYtDlp(args: string[], timeoutMs = 60_000): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(ytdlpPath(), args, {
      env: { ...process.env, PYTHONIOENCODING: "utf-8" },
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    let settled = false;

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      child.kill("SIGKILL");
      reject(new Error("TIMEOUT"));
    }, timeoutMs);

    child.stdout.on("data", (chunk: Buffer) => {
      if (stdout.length < 30_000_000) stdout += chunk.toString("utf8");
    });
    child.stderr.on("data", (chunk: Buffer) => {
      if (stderr.length < 20_000) stderr += chunk.toString("utf8");
    });
    child.on("error", (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (code === 0) resolve(stdout);
      else {
        const error = new Error("YTDLP_FAILED") as Error & { details?: string };
        error.details = stderr;
        reject(error);
      }
    });
  });
}

function isBotCheck(details: string): boolean {
  return /confirm you.{0,3}re not a bot|not a bot|sign in to confirm|too many requests|please sign in|rate.?limit/i.test(
    details,
  );
}

/** Each entry is one extraction strategy. Later entries are tried only for retryable errors. */
const YOUTUBE_CLIENTS: string[][] = [
  [],
  ["--extractor-args", "youtube:player_client=default,tv,web_safari"],
  ["--extractor-args", "youtube:player_client=android_vr,ios"],
  ["--extractor-args", "youtube:player_client=web_embedded,tv_simply,mweb"],
  ["--extractor-args", "youtube:player_client=android,web"],
];

export async function runYtDlpSmart(
  args: string[],
  url: string,
  timeoutMs: number,
  platform: Platform | "any" = "any",
  onAttempt?: (index: number) => void,
): Promise<string> {
  let lastError: unknown = null;

  for (let index = 0; index < YOUTUBE_CLIENTS.length; index++) {
    const clientArgs = YOUTUBE_CLIENTS[index];
    try {
      onAttempt?.(index);
      return await runYtDlp([...args, ...clientArgs, url], timeoutMs);
    } catch (error) {
      lastError = error;
      const details =
        error instanceof Error && "details" in error
          ? String((error as Error & { details?: string }).details || "")
          : "";
      const retryable = platform === "youtube" || platform === "any";
      if (!retryable || !isBotCheck(details)) throw error;
      // brief pause before switching strategy, avoids hammering the same IP
      await new Promise((resolve) => setTimeout(resolve, 400 * (index + 1)));
    }
  }

  throw lastError ?? new Error("YTDLP_FAILED");
}

export async function getVideoInfo(rawUrl: string): Promise<VideoInfo> {
  const { url, platform } = validateMediaUrl(rawUrl);
  const output = await runYtDlpSmart(
    ["--dump-single-json", "--skip-download", ...BASE_ARGS, ...runtimeArgs()],
    url,
    90_000,
    platform,
  );

  const data = JSON.parse(output);
  if (data.is_live) throw new Error("LIVE_NOT_SUPPORTED");

  const entry = Array.isArray(data.entries) ? data.entries.find(Boolean) : data;
  const media = entry || data;

  const heights = new Set<number>();
  if (Array.isArray(media.formats)) {
    for (const format of media.formats) {
      if (format?.vcodec !== "none" && Number.isFinite(format?.height) && format.height >= 144) {
        heights.add(Math.round(format.height));
      }
    }
  }

  // Facebook (and some Instagram posts) expose only "hd"/"sd" labels, no pixel height.
  if (!heights.size && Array.isArray(media.formats)) {
    for (const format of media.formats) {
      if (!format || format.vcodec === "none") continue;
      const label = `${format.format_id || ""} ${format.format_note || ""}`;
      if (/\bhd\b|1080|720/i.test(label)) heights.add(720);
      else if (/\bsd\b|480|360/i.test(label)) heights.add(360);
    }
  }

  const standardHeights = [2160, 1440, 1080, 720, 480, 360, 240];
  const maxSourceHeight = heights.size ? Math.max(...heights) : 0;
  const qualities = standardHeights.filter((height) => height <= maxSourceHeight && heights.has(height));

  if (!qualities.length && Number.isFinite(media.height) && media.height >= 144) {
    qualities.push(Math.round(Number(media.height)));
  }

  const thumbnails = Array.isArray(media.thumbnails) ? media.thumbnails : [];
  const thumbnail =
    media.thumbnail ||
    thumbnails
      .filter((item: { url?: string }) => item?.url)
      .sort((a: { width?: number }, b: { width?: number }) => (b.width || 0) - (a.width || 0))[0]?.url ||
    null;

  return {
    id: String(media.id || "video"),
    title: String(media.title || media.description || "فيديو بدون عنوان").slice(0, 500),
    thumbnail,
    duration: Number.isFinite(media.duration) ? Math.round(media.duration) : null,
    uploader: media.uploader || media.channel || media.creator || media.uploader_id || null,
    viewCount: Number.isFinite(media.view_count) ? media.view_count : null,
    likeCount: Number.isFinite(media.like_count) ? media.like_count : null,
    platform,
    qualities,
    webpageUrl: media.webpage_url || url,
  };
}

const QUALITIES = ["best", "2160", "1440", "1080", "720", "480", "360", "240", "audio"];

export function normalizeQuality(value: string | null | undefined): string {
  return value && QUALITIES.includes(value) ? value : "best";
}

/**
 * Format selection tuned to never come back empty: prefer H.264 MP4 (plays
 * everywhere), then any MP4, then anything yt-dlp can merge.
 */
export function formatArguments(quality: string, compat = false): string[] {
  if (quality === "audio") {
    return [
      "-f",
      "bestaudio/best",
      "--extract-audio",
      "--audio-format",
      "mp3",
      "--audio-quality",
      "0",
      "--embed-thumbnail",
      "--add-metadata",
    ];
  }

  if (quality === "best") {
    if (compat) {
      return [
        "-S",
        "res,vcodec:h264,acodec:aac",
        "-f",
        "bv*+ba/b",
        "--merge-output-format",
        "mp4",
        "--recode-video",
        "mp4",
      ];
    }
    return [
      "-f",
      "bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/bv*+ba/b",
      "--merge-output-format",
      "mp4/mkv",
    ];
  }

  const height = Number(quality);
  if (compat) {
    return [
      "-S",
      `res:${height},vcodec:h264,acodec:aac`,
      "-f",
      `bv*[height<=${height}]+ba/b[height<=${height}]/b`,
      "--merge-output-format",
      "mp4",
      "--recode-video",
      "mp4",
    ];
  }

  return [
    "-f",
    `bv*[height<=${height}][ext=mp4]+ba[ext=m4a]/b[height<=${height}][ext=mp4]/bv*[height<=${height}]+ba/b[height<=${height}]/bv*+ba/b`,
    "--merge-output-format",
    "mp4/mkv",
  ];
}

export type FriendlyError = { code: string; message: string; status: number };

/**
 * Maps a raw failure to a stable `code` (the UI shows it in the active language)
 * plus an Arabic message for direct API consumers.
 */
export function friendlyError(error: unknown): FriendlyError {
  const raw = error instanceof Error ? error.message : "UNKNOWN";
  const details =
    error instanceof Error && "details" in error
      ? String((error as Error & { details?: string }).details || "")
      : "";
  const text = `${raw}\n${details}`.toLowerCase();

  if (raw === "INVALID_URL") {
    return { code: "INVALID_URL", message: "الرابط غير صالح. تأكد من نسخه كاملًا ثم حاول مجددًا.", status: 400 };
  }
  if (raw === "UNSUPPORTED_PLATFORM") {
    return {
      code: "UNSUPPORTED_PLATFORM",
      message:
        "هذا الموقع غير مدعوم. المدعوم حاليًا: يوتيوب، إنستغرام، فيسبوك، تيك توك، ومنصات أخرى مثل X وريديت وفيميو وتويتر وتويش وساوندكلاود.",
      status: 400,
    };
  }
  if (raw === "LIVE_NOT_SUPPORTED") {
    return { code: "LIVE_NOT_SUPPORTED", message: "البث المباشر غير مدعوم. جرّب بعد انتهاء البث ونشر التسجيل.", status: 422 };
  }
  if (raw === "TIMEOUT") {
    return { code: "TIMEOUT", message: "استغرق جلب الفيديو وقتًا طويلًا. أعد المحاولة، فالاتصال قد يتحسن.", status: 504 };
  }
  if (raw === "TOO_MANY_JOBS") {
    return { code: "TOO_MANY_JOBS", message: "الخادم مشغول الآن. أعد المحاولة بعد قليل.", status: 429 };
  }
  if (raw === "OUTPUT_NOT_FOUND") {
    return {
      code: "NO_VIDEO",
      message: "لم نجد فيديو قابلًا للتحميل في هذا الرابط. تأكد أنه رابط منشور وليس حسابًا أو صفحة رئيسية.",
      status: 422,
    };
  }
  if (text.includes("not a bot") || text.includes("sign in to confirm") || text.includes("too many requests")) {
    return {
      code: "BOT_CHECK",
      message:
        "يوتيوب رفض الطلب من عنوان الخادم (تحقق أمني). الحل: أضف ملف cookies.txt أو متغيّر YTDLP_PROXY، أو شغّل الأداة على جهازك/خادم بسرعة إنترنت سكنية.",
      status: 403,
    };
  }
  if (text.includes("age") && text.includes("confirm")) {
    return { code: "AGE_RESTRICTED", message: "هذا الفيديو مقيّد بعمر معيّن ويحتاج ملف cookies من حساب مسجّل لتحميله.", status: 403 };
  }
  if (text.includes("private") || text.includes("login") || text.includes("sign in") || text.includes("cookies")) {
    return {
      code: "PRIVATE",
      message:
        "هذا الفيديو خاص أو يتطلب تسجيل الدخول. المنشورات العامة فقط مدعومة؛ أضف cookies من حسابك إن كان المحتوى يخصك.",
      status: 403,
    };
  }
  if (text.includes("unavailable") || text.includes("not available") || text.includes("removed") || text.includes("deleted")) {
    return { code: "UNAVAILABLE", message: "الفيديو غير متاح، ربما حُذف أو فُرضت عليه قيود من المنصة.", status: 404 };
  }
  if (text.includes("unsupported url") || text.includes("no video formats") || text.includes("no suitable")) {
    return {
      code: "NO_VIDEO",
      message: "لم نجد فيديو قابلًا للتحميل في هذا الرابط. تأكد أنه رابط منشور وليس حسابًا أو صفحة رئيسية.",
      status: 422,
    };
  }
  if (text.includes("copyright") || text.includes("blocked") || text.includes("geo")) {
    return { code: "BLOCKED", message: "المنصة تمنع تحميل هذا المحتوى بسبب قيود الناشر أو المنطقة.", status: 403 };
  }
  if (text.includes("timed out") || text.includes("connection") || text.includes("network")) {
    return { code: "NETWORK", message: "تعذّر الاتصال بالمصدر. تحقق من الشبكة وأعد المحاولة.", status: 502 };
  }

  return {
    code: "UNKNOWN",
    message: "تعذر إتمام العملية. تأكد أن الرابط عام وصحيح، ثم أعد المحاولة.",
    status: 422,
  };
}
