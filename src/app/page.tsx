"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  AudioLines,
  Check,
  CheckCircle2,
  ChevronLeft,
  ClipboardPaste,
  Clock3,
  Download,
  Eye,
  FileVideo,
  Gauge,
  GitBranch,
  History,
  Link2,
  LoaderCircle,
  LockKeyhole,
  Music2,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "@/components/platform-icons";
import { BRAND } from "@/lib/brand";

type Platform = "youtube" | "instagram" | "facebook" | "tiktok" | "other";

type VideoInfo = {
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
};

type JobView = {
  id: string;
  status: "queued" | "running" | "ready" | "error" | "canceled";
  stage: "queued" | "preparing" | "downloading" | "merging" | "converting" | "finalizing" | "done";
  progress: number;
  speed: string | null;
  eta: string | null;
  downloaded: string | null;
  total: string | null;
  fileName: string | null;
  fileSize: number | null;
  error: string | null;
};

type HistoryItem = {
  id: string;
  title: string;
  url: string;
  thumbnail: string | null;
  platform: Platform;
  quality: string;
  date: number;
};

const platformMeta = {
  youtube: { name: "يوتيوب", icon: YoutubeIcon, color: "#ff5252" },
  instagram: { name: "إنستغرام", icon: InstagramIcon, color: "#f472b6" },
  facebook: { name: "فيسبوك", icon: FacebookIcon, color: "#60a5fa" },
  tiktok: { name: "تيك توك", icon: Music2, color: "#5eead4" },
  other: { name: "منصة أخرى", icon: Link2, color: "#c7f36b" },
};

const qualityNames: Record<string, { title: string; subtitle: string }> = {
  best: { title: "أفضل جودة", subtitle: "أعلى دقة متاحة" },
  "2160": { title: "4K Ultra HD", subtitle: "2160p" },
  "1440": { title: "2K QHD", subtitle: "1440p" },
  "1080": { title: "Full HD", subtitle: "1080p" },
  "720": { title: "HD", subtitle: "720p" },
  "480": { title: "جودة متوسطة", subtitle: "480p" },
  "360": { title: "جودة خفيفة", subtitle: "360p" },
  "240": { title: "حجم صغير", subtitle: "240p" },
  audio: { title: "صوت MP3", subtitle: "استخراج الصوت فقط" },
};

const stageLabels: Record<JobView["stage"], string> = {
  queued: "في قائمة الانتظار…",
  preparing: "جارٍ قراءة الرابط وتحديد الجودة…",
  downloading: "جارٍ تنزيل البيانات",
  merging: "جارٍ دمج الصوت مع الصورة",
  converting: "جارٍ التحويل للصيغة النهائية",
  finalizing: "لمسات أخيرة على الملف",
  done: "اكتمل التحميل",
};

function formatDuration(seconds: number | null) {
  if (!seconds || seconds < 0) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return h
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${m}:${String(s).padStart(2, "0")}`;
}

function compactNumber(value: number | null) {
  if (value === null) return null;
  return new Intl.NumberFormat("ar", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

function formatBytes(bytes: number | null) {
  if (!bytes) return null;
  const units = ["بايت", "كيلوبايت", "ميغابايت", "غيغابايت"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unit]}`;
}

function detectPlatform(value: string): Platform | null {
  try {
    const host = new URL(value).hostname.toLowerCase();
    if (host === "youtu.be" || host.endsWith(".youtu.be") || host.endsWith("youtube.com")) return "youtube";
    if (host.endsWith("instagram.com")) return "instagram";
    if (host.endsWith("facebook.com") || host.endsWith("fb.watch") || host.endsWith("fb.com")) return "facebook";
    if (host.endsWith("tiktok.com")) return "tiktok";
    if (
      /(twitter|x|threads|reddit|vimeo|dailymotion|pinterest|linkedin|twitch|soundcloud|tumblr|vk|ok|bilibili|rumble|streamable|snapchat)\.(com|ru|tv|net|co)/.test(
        host,
      )
    )
      return "other";
  } catch {}
  return null;
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState<VideoInfo | null>(null);
  const [quality, setQuality] = useState("best");
  const [compat, setCompat] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [thumbnailError, setThumbnailError] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [job, setJob] = useState<JobView | null>(null);
  const [jobError, setJobError] = useState("");
  const [lastQuality, setLastQuality] = useState("best");
  const resultRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    // توقيع المصدر: يظهر في وحدة تحكم المتصفح لمن يحاول نسب المشروع لنفسه
    console.log(
      `%c${BRAND.name} ${BRAND.version}%c\nصُنع بواسطة ${BRAND.owner} · ${BRAND.repo}\nبصمة الإصدار: ${BRAND.fingerprint}`,
      "color:#c7f36b;font-weight:800;font-size:14px",
      "color:#98a29a;font-size:11px",
    );
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nazzil-history-v1");
      if (saved) setHistory(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const detected = detectPlatform(url);
  const PlatformIcon = detected ? platformMeta[detected].icon : Link2;
  const qualityOptions = useMemo(() => ["best", ...(info?.qualities || []).map(String), "audio"], [info]);
  const busy = job?.status === "queued" || job?.status === "running";

  async function fetchInfo(event?: FormEvent) {
    event?.preventDefault();
    const cleanUrl = url.trim();
    if (!cleanUrl) {
      setError("الصق رابط الفيديو أولًا.");
      inputRef.current?.focus();
      return;
    }
    if (!detectPlatform(cleanUrl)) {
      setError("الرابط غير مدعوم. الصق رابطًا من يوتيوب أو إنستغرام أو فيسبوك أو تيك توك أو منصة مدعومة أخرى.");
      return;
    }

    setLoading(true);
    setError("");
    setInfo(null);
    setJob(null);
    setJobError("");
    setThumbnailError(false);
    setQuality("best");

    try {
      const response = await fetch("/api/info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: cleanUrl }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر جلب معلومات الفيديو.");
      setInfo(data);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "حدث خطأ غير متوقع. حاول مجددًا.");
    } finally {
      setLoading(false);
    }
  }

  async function pasteLink() {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) return setToast("الحافظة فارغة حاليًا.");
      setUrl(text.trim());
      setError("");
      inputRef.current?.focus();
    } catch {
      setToast("تعذر قراءة الحافظة. الصق الرابط يدويًا.");
      inputRef.current?.focus();
    }
  }

  function saveHistory(item: HistoryItem) {
    const next = [item, ...history.filter((old) => !(old.id === item.id && old.quality === item.quality))].slice(0, 8);
    setHistory(next);
    try {
      localStorage.setItem("nazzil-history-v1", JSON.stringify(next));
    } catch {}
  }

  function triggerFileDownload(jobId: string, title: string, selected: string) {
    const safeTitle =
      title
        .replace(/[\\/:*?"<>|]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 90) || "video";
    const anchor = document.createElement("a");
    anchor.href = `/api/jobs/${jobId}/file`;
    anchor.download = `${safeTitle}.${selected === "audio" ? "mp3" : "mp4"}`;
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  function stopPolling() {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  async function pollJob(jobId: string, title: string, selected: string) {
    stopPolling();
    try {
      const response = await fetch(`/api/jobs/${jobId}`, { cache: "no-store" });
      if (!response.ok) {
        setJobError("انتهت جلسة التحميل. أعد المحاولة من جديد.");
        return;
      }
      const data: JobView = await response.json();
      setJob(data);

      if (data.status === "ready") {
        triggerFileDownload(jobId, title, selected);
        setToast("الملف جاهز وبدأ التحميل إلى جهازك.");
        return;
      }
      if (data.status === "error") {
        setJobError(data.error || "تعذر إتمام التحميل. جرّب جودة أخرى أو أعد المحاولة.");
        return;
      }
      if (data.status === "canceled") {
        setToast("تم إلغاء التحميل.");
        return;
      }
      timerRef.current = window.setTimeout(() => void pollJob(jobId, title, selected), 900);
    } catch {
      timerRef.current = window.setTimeout(() => void pollJob(jobId, title, selected), 2000);
    }
  }

  async function startDownload(selected = quality) {
    if (!info) return;
    const title = info.title;
    setLastQuality(selected);
    setJobError("");
    setJob({
      id: "pending",
      status: "queued",
      stage: "queued",
      progress: 0,
      speed: null,
      eta: null,
      downloaded: null,
      total: null,
      fileName: null,
      fileSize: null,
      error: null,
    });

    saveHistory({
      id: info.id,
      title: info.title,
      url: url.trim(),
      thumbnail: info.thumbnail,
      platform: info.platform,
      quality: selected,
      date: Date.now(),
    });

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim(), quality: selected, compat }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر بدء التحميل.");
      setJob(data);
      void pollJob(data.id, title, selected);
    } catch (caught) {
      setJob(null);
      setJobError(caught instanceof Error ? caught.message : "تعذر بدء التحميل.");
    }
  }

  async function cancelDownload() {
    if (!job || job.id === "pending") return;
    stopPolling();
    try {
      const response = await fetch(`/api/jobs/${job.id}`, { method: "DELETE" });
      const data = await response.json();
      if (response.ok) setJob(data);
    } catch {}
    setToast("تم إلغاء التحميل.");
  }

  function retryDownload() {
    setJob(null);
    setJobError("");
    void startDownload(lastQuality);
  }

  function useHistory(item: HistoryItem) {
    setUrl(item.url);
    setInfo(null);
    setJob(null);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => inputRef.current?.focus(), 400);
  }

  function clearHistory() {
    setHistory([]);
    try {
      localStorage.removeItem("nazzil-history-v1");
    } catch {}
    setToast("تم مسح سجل التحميلات من هذا الجهاز.");
  }

  return (
    <div className="site-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="header">
        <div className="container header-inner">
          <a className="brand" href="#" aria-label={`${BRAND.name} — الصفحة الرئيسية`}>
            <span className="brand-mark"><Download size={23} strokeWidth={2.5} /></span>
            <span className="brand-word">نَزّل</span>
            <span className="pro-badge">PRO</span>
          </a>
          <nav className="nav-links" aria-label="التنقل الرئيسي">
            <a href="#features">المميزات</a>
            <a href="#how">طريقة الاستخدام</a>
            <a href="#faq">الأسئلة الشائعة</a>
          </nav>
          <div className="safe-pill"><span className="status-dot" /> يعمل الآن</div>
        </div>
      </header>

      <main>
        <section className="hero container">
          <div className="hero-badge"><Sparkles size={15} /> سريع، بسيط، وبجودة أصلية</div>
          <h1>الفيديو اللي تحبه،<br /><span>محفوظ عندك.</span></h1>
          <p className="hero-description">
            حمّل الفيديوهات العامة من منصاتك المفضلة بجودات متعددة،
            <br className="desktop-break" /> أو استخرج الصوت MP3 — بدون برامج أو تسجيل حساب.
          </p>

          <div className="platforms" aria-label="المنصات المدعومة">
            {(Object.keys(platformMeta) as Platform[])
              .filter((key) => key !== "other")
              .map((key) => {
                const item = platformMeta[key];
                const Icon = item.icon;
                return (
                  <div className={`platform-chip ${detected === key ? "active" : ""}`} key={key}>
                    <Icon size={19} style={{ color: item.color }} />
                    <span>{item.name}</span>
                  </div>
                );
              })}
            <div className="platform-chip more-chip"><Zap size={17} /> <span>+ منصات أخرى</span></div>
          </div>

          <div className="downloader-card">
            <form onSubmit={fetchInfo}>
              <label htmlFor="video-url">رابط الفيديو</label>
              <div className={`url-form ${error ? "has-error" : ""}`}>
                <div className="url-input-wrap">
                  <PlatformIcon size={21} className="input-icon" />
                  <input
                    ref={inputRef}
                    id="video-url"
                    type="url"
                    inputMode="url"
                    dir="ltr"
                    value={url}
                    onChange={(event) => {
                      setUrl(event.target.value);
                      if (error) setError("");
                    }}
                    placeholder="https://www.youtube.com/watch?v=..."
                    autoComplete="off"
                    spellCheck={false}
                    aria-describedby={error ? "url-error" : undefined}
                  />
                  {url && (
                    <button className="clear-input" type="button" onClick={() => { setUrl(""); setError(""); inputRef.current?.focus(); }} aria-label="مسح الرابط">
                      <X size={17} />
                    </button>
                  )}
                </div>
                <button className="paste-button" type="button" onClick={pasteLink}>
                  <ClipboardPaste size={18} /> <span>لصق</span>
                </button>
                <button className="fetch-button" type="submit" disabled={loading}>
                  {loading ? <LoaderCircle className="spin" size={20} /> : <Download size={20} />}
                  <span>{loading ? "جارٍ الجلب…" : "جلب الفيديو"}</span>
                </button>
              </div>
            </form>

            {error && (
              <div className="error-box" id="url-error" role="alert">
                <AlertCircle size={19} />
                <span>{error}</span>
              </div>
            )}

            <div className="privacy-line">
              <ShieldCheck size={15} />
              <span>لا نحتفظ بالفيديوهات أو بروابطك بعد اكتمال التحميل</span>
              <span className="line-separator" />
              <span>المحتوى العام فقط</span>
            </div>
          </div>
        </section>

        {loading && (
          <section className="container result-section" aria-label="جارٍ تحميل المعلومات">
            <div className="result-card skeleton-card">
              <div className="skeleton skeleton-thumbnail" />
              <div className="skeleton-content">
                <div className="skeleton skeleton-line short" />
                <div className="skeleton skeleton-line" />
                <div className="skeleton skeleton-line medium" />
                <div className="skeleton skeleton-options" />
              </div>
            </div>
          </section>
        )}

        {info && !loading && (
          <section className="container result-section" ref={resultRef} aria-live="polite">
            <div className="result-card">
              <div className="thumbnail-wrap">
                {info.thumbnail && !thumbnailError ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={info.thumbnail} alt="" referrerPolicy="no-referrer" onError={() => setThumbnailError(true)} />
                ) : (
                  <div className="thumbnail-fallback"><FileVideo size={48} /></div>
                )}
                <div className="thumbnail-gradient" />
                <span className="ready-badge"><CheckCircle2 size={14} /> جاهز للتحميل</span>
                {formatDuration(info.duration) && <span className="duration-badge">{formatDuration(info.duration)}</span>}
                <span className="play-mark"><Play size={23} fill="currentColor" /></span>
              </div>

              <div className="video-details">
                <div className="video-platform">
                  {(() => {
                    const meta = platformMeta[info.platform] || platformMeta.other;
                    const Icon = meta.icon;
                    return <><Icon size={16} style={{ color: meta.color }} /> {meta.name}</>;
                  })()}
                </div>
                <h2>{info.title}</h2>
                <div className="video-meta">
                  {info.uploader && <span className="uploader">{info.uploader}</span>}
                  {info.viewCount !== null && <span><Eye size={15} /> {compactNumber(info.viewCount)}</span>}
                  {info.likeCount !== null && <span><ThumbsUp size={14} /> {compactNumber(info.likeCount)}</span>}
                  {info.duration && <span><Clock3 size={14} /> {formatDuration(info.duration)}</span>}
                </div>

                <div className="quality-heading">
                  <strong>اختر الصيغة والجودة</strong>
                  <span>MP4 فيديو · MP3 صوت</span>
                </div>
                <div className="quality-grid">
                  {qualityOptions.map((value) => {
                    const item = qualityNames[value] || { title: `${value}p`, subtitle: "فيديو MP4" };
                    const selected = quality === value;
                    return (
                      <button
                        type="button"
                        key={value}
                        className={`quality-option ${selected ? "selected" : ""} ${value === "audio" ? "audio-option" : ""}`}
                        onClick={() => setQuality(value)}
                        disabled={busy}
                        aria-pressed={selected}
                      >
                        <span className="quality-icon">{value === "audio" ? <AudioLines size={19} /> : <FileVideo size={19} />}</span>
                        <span className="quality-copy"><strong>{item.title}</strong><small>{item.subtitle}</small></span>
                        <span className="radio-mark">{selected && <Check size={13} strokeWidth={3} />}</span>
                      </button>
                    );
                  })}
                </div>

                {quality !== "audio" && (
                  <label className="compat-toggle">
                    <input
                      type="checkbox"
                      checked={compat}
                      onChange={(event) => setCompat(event.target.checked)}
                      disabled={busy}
                    />
                    <span className="compat-track"><span /></span>
                    <span className="compat-copy">
                      <strong>توافق أقصى <span className="ltr-inline">H.264</span></strong>
                      <small>حوّل الفيديو لصيغة تعمل على كل الأجهزة — أبطأ قليلًا وحجم أكبر</small>
                    </span>
                  </label>
                )}

                {!job && (
                  <button className="download-button" type="button" onClick={() => startDownload()} disabled={busy}>
                    <Download size={22} />
                    <span>{quality === "audio" ? "تحميل الصوت MP3" : "تحميل الفيديو الآن"}</span>
                    <ChevronLeft size={20} />
                  </button>
                )}

                {job && busy && (
                  <div className="progress-panel" role="status" aria-live="polite">
                    <div className="progress-top">
                      <span className="progress-stage">
                        {job.id === "pending" ? "جارٍ تجهيز الطلب…" : stageLabels[job.stage]}
                        {job.status === "queued" && job.id !== "pending" ? " (في الانتظار)" : ""}
                      </span>
                      <span className="progress-percent">{Math.round(job.progress)}%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${Math.max(2, Math.min(100, job.progress))}%` }} />
                    </div>
                    <div className="progress-stats">
                      <span><Zap size={13} /> {job.speed || "—"}</span>
                      <span><Clock3 size={13} /> متبقٍ {job.eta || "—"}</span>
                      <span><FileVideo size={13} /> {job.downloaded || "—"}{job.total ? ` / ${job.total}` : ""}</span>
                    </div>
                    <button className="cancel-button" type="button" onClick={cancelDownload} disabled={job.id === "pending"}>
                      <X size={15} /> إلغاء التحميل
                    </button>
                  </div>
                )}

                {job && job.status === "ready" && (
                  <div className="done-panel">
                    <div className="done-copy">
                      <CheckCircle2 size={20} />
                      <span>
                        جاهز — {job.fileName ? job.fileName.slice(0, 42) : "الملف"} {job.fileSize ? `(${formatBytes(job.fileSize)})` : ""}
                      </span>
                    </div>
                    <div className="done-actions">
                      <button type="button" className="download-button small" onClick={() => startDownload(lastQuality)}>
                        <RefreshCw size={17} /> تحميل مرة أخرى
                      </button>
                      <button type="button" className="ghost-button" onClick={() => setJob(null)}>اختيار جودة أخرى</button>
                    </div>
                  </div>
                )}

                {jobError && (
                  <div className="error-box job-error" role="alert">
                    <AlertCircle size={19} />
                    <div className="job-error-body">
                      <span>{jobError}</span>
                      <button type="button" className="retry-button" onClick={retryDownload}>
                        <RefreshCw size={14} /> إعادة المحاولة
                      </button>
                    </div>
                  </div>
                )}

                <p className="download-hint"><ShieldCheck size={14} /> يُحذف الملف المؤقت من الخادم بعد إرسال التحميل</p>
              </div>
            </div>
          </section>
        )}

        {history.length > 0 && (
          <section className="container history-section">
            <div className="section-heading compact-heading">
              <div><span className="eyebrow"><History size={15} /> محفوظ على جهازك</span><h2>آخر التحميلات</h2></div>
              <button className="text-button" onClick={clearHistory}><Trash2 size={15} /> مسح السجل</button>
            </div>
            <div className="history-list">
              {history.map((item) => {
                const meta = platformMeta[item.platform] || platformMeta.other;
                const Icon = meta.icon;
                return (
                  <button className="history-item" key={`${item.id}-${item.quality}-${item.date}`} onClick={() => useHistory(item)}>
                    <span className="history-thumb">
                      {item.thumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.thumbnail} alt="" referrerPolicy="no-referrer" />
                      ) : <FileVideo size={21} />}
                    </span>
                    <span className="history-copy"><strong>{item.title}</strong><small><Icon size={12} style={{ color: meta.color }} /> {meta.name} · {qualityNames[item.quality]?.title || item.quality}</small></span>
                    <ChevronLeft className="history-arrow" size={18} />
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <section className="container features-section" id="features">
          <div className="section-heading">
            <span className="eyebrow"><Zap size={15} /> مصمم ليكون سهلًا وقويًا</span>
            <h2>كل ما تحتاجه، بدون تعقيد</h2>
            <p>من الرابط إلى الملف الجاهز في ثلاث خطوات بسيطة.</p>
          </div>
          <div className="features-grid">
            <article className="feature-card"><span className="feature-icon green"><FileVideo size={24} /></span><h3>جودات متعددة</h3><p>اختر الدقة المناسبة لك، من أحجام خفيفة حتى 4K عندما تتوفر في الفيديو الأصلي.</p></article>
            <article className="feature-card"><span className="feature-icon purple"><AudioLines size={24} /></span><h3>استخراج الصوت</h3><p>حوّل الفيديو إلى ملف MP3 بجودة عالية واحتفظ بالمقاطع والبودكاست المفضلة.</p></article>
            <article className="feature-card"><span className="feature-icon blue"><Gauge size={24} /></span><h3>تحميل لا يستسلم</h3><p>محاولات متعددة تلقائيًا، واستكمال التحميل، وتقدّم مباشر مع إمكانية الإلغاء في أي لحظة.</p></article>
            <article className="feature-card"><span className="feature-icon green"><LockKeyhole size={24} /></span><h3>خصوصية أوضح</h3><p>لا حسابات ولا كلمات مرور. تُعالج الملفات مؤقتًا وتُحذف بعد إرسالها إلى جهازك.</p></article>
            <article className="feature-card"><span className="feature-icon purple"><Sparkles size={24} /></span><h3>أكثر من أربع منصات</h3><p>يوتيوب وإنستغرام وفيسبوك وتيك توك، إضافة إلى X وريديت وفيميو وتويش وغيرها.</p></article>
            <article className="feature-card"><span className="feature-icon blue"><ShieldCheck size={24} /></span><h3>توافق أقصى</h3><p>وضع H.264 عند الحاجة ليعمل الفيديو على التلفاز والهواتف القديمة وبرامج المونتاج.</p></article>
          </div>
        </section>

        <section className="container how-section" id="how">
          <div className="section-heading"><span className="eyebrow">ثلاث خطوات فقط</span><h2>كيف يعمل نَزّل؟</h2></div>
          <div className="steps-grid">
            <article><span className="step-number">01</span><div><h3>انسخ الرابط</h3><p>من يوتيوب أو إنستغرام أو فيسبوك أو تيك توك، انسخ رابط المنشور العام.</p></div></article>
            <article><span className="step-number">02</span><div><h3>الصقه هنا</h3><p>سنجلب الغلاف والعنوان والجودات المتاحة تلقائيًا دون تسجيل دخول.</p></div></article>
            <article><span className="step-number">03</span><div><h3>اختر وحمّل</h3><p>حدد جودة الفيديو أو صيغة MP3، وتابع التقدّم حتى يصل الملف إلى جهازك.</p></div></article>
          </div>
        </section>

        <section className="container faq-section" id="faq">
          <div className="section-heading"><span className="eyebrow">معلومات مفيدة</span><h2>الأسئلة الشائعة</h2></div>
          <div className="faq-list">
            <details><summary>هل يدعم الفيديوهات الخاصة أو المحمية؟<ChevronLeft size={19} /></summary><p>لا. الأداة مصممة للمحتوى العام فقط، ولا تتجاوز تسجيل الدخول أو إعدادات الخصوصية أو إدارة الحقوق الرقمية.</p></details>
            <details><summary>ماذا يحدث عند تعطّل التحميل في المنتصف؟<ChevronLeft size={19} /></summary><p>يعيد المحرك المحاولة تلقائيًا عدة مرات، ويستكمل الأجزاء الناقصة قبل الدمج. وإن فشل، يظهر زر «إعادة المحاولة» مع سبب واضح.</p></details>
            <details><summary>لماذا لا تظهر جميع الجودات لكل فيديو؟<ChevronLeft size={19} /></summary><p>تعتمد الجودات على ما نشرته المنصة أصلًا. لا يمكن إنشاء دقة 4K حقيقية لفيديو رُفع بدقة أقل.</p></details>
            <details><summary>هل يمكنني استخدام أي فيديو بعد تحميله؟<ChevronLeft size={19} /></summary><p>التحميل لا ينقل ملكية المحتوى. تأكد من حصولك على إذن المالك أو وجود ترخيص يسمح بالاستخدام، خصوصًا عند إعادة النشر أو الاستخدام التجاري.</p></details>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-top">
            <a className="brand footer-brand" href="#"><span className="brand-mark"><Download size={19} /></span><span className="brand-word">{BRAND.name}</span></a>
            <div className="footer-credit">
              <a href={`https://github.com/${BRAND.handle}`} target="_blank" rel="noopener noreferrer">
                صُنع بواسطة {BRAND.owner} (@{BRAND.handle})
              </a>
              <a href={BRAND.repo} target="_blank" rel="noopener noreferrer"><GitBranch size={12} /> المصدر على GitHub</a>
              <span className="fingerprint" dir="ltr">v{BRAND.version} · {BRAND.fingerprint}</span>
            </div>
          </div>
          <div className="footer-bottom">
            <p>حمّل المحتوى الذي تملكه أو لديك إذن باستخدامه، واحترم حقوق صنّاع المحتوى.</p>
            <span>© {BRAND.year} {BRAND.name} — جميع الحقوق محفوظة</span>
          </div>
        </div>
      </footer>

      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={20} />
          <span>{toast}</span>
          <button onClick={() => setToast("")} aria-label="إغلاق التنبيه"><X size={16} /></button>
        </div>
      )}
    </div>
  );
}
