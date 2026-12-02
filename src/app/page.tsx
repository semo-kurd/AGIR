"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  AudioLines,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardPaste,
  Clock3,
  Download,
  Eye,
  FileVideo,
  Gauge,
  GitBranch,
  Globe,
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
import { dictionaries, errorMessage, type Lang, type PlatformKey } from "@/lib/i18n";

type Platform = PlatformKey;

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
  errorCode?: string | null;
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

/** خطأ قادم من الـ API: نحتفظ بالرمز لنعرضه بلغة المستخدم الحالية. */
type UiError = { code?: string | null; text?: string | null };

class ApiError extends Error {
  code?: string | null;
  constructor(message: string, code?: string | null) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

const platformMeta = {
  youtube: { icon: YoutubeIcon, color: "#ff5252" },
  instagram: { icon: InstagramIcon, color: "#f472b6" },
  facebook: { icon: FacebookIcon, color: "#60a5fa" },
  tiktok: { icon: Music2, color: "#5eead4" },
  other: { icon: Link2, color: "#c7f36b" },
};

const featureIcons = [
  { icon: FileVideo, tone: "green" },
  { icon: AudioLines, tone: "purple" },
  { icon: Gauge, tone: "blue" },
  { icon: LockKeyhole, tone: "green" },
  { icon: Sparkles, tone: "purple" },
  { icon: ShieldCheck, tone: "blue" },
];

function formatDuration(seconds: number | null) {
  if (!seconds || seconds < 0) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return h
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${m}:${String(s).padStart(2, "0")}`;
}

function compactNumber(value: number | null, locale: string) {
  if (value === null) return null;
  return new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

function formatBytes(bytes: number | null, units: string[]) {
  if (!bytes) return null;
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
  const [lang, setLang] = useState<Lang>("ar");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState<VideoInfo | null>(null);
  const [quality, setQuality] = useState("best");
  const [compat, setCompat] = useState(false);
  const [error, setError] = useState<UiError | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [thumbnailError, setThumbnailError] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [job, setJob] = useState<JobView | null>(null);
  const [jobError, setJobError] = useState<UiError | null>(null);
  const [lastQuality, setLastQuality] = useState("best");
  const resultRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  const t = dictionaries[lang];
  const Chevron = t.dir === "rtl" ? ChevronLeft : ChevronRight;

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nazzil-lang");
      if (saved === "ar" || saved === "en") setLang(saved);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = t.lang;
    document.documentElement.dir = t.dir;
    document.title = t.title;
  }, [t]);

  useEffect(() => {
    // سطر تعريف يظهر في وحدة تحكم المتصفح
    console.log(
      `%c${t.brandWord} ${BRAND.version}%c\n${t.madeByWord} ${BRAND.owner} · ${BRAND.repo}`,
      "color:#c7f36b;font-weight:800;font-size:14px",
      "color:#98a29a;font-size:11px",
    );
  }, [t]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("nazzil-history-v1");
      if (saved) setHistory(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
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

  function toggleLang() {
    const next: Lang = lang === "ar" ? "en" : "ar";
    setLang(next);
    try {
      localStorage.setItem("nazzil-lang", next);
    } catch {}
  }

  async function fetchInfo(event?: FormEvent) {
    event?.preventDefault();
    const cleanUrl = url.trim();
    if (!cleanUrl) {
      setError({ code: "EMPTY_URL" });
      inputRef.current?.focus();
      return;
    }
    if (!detectPlatform(cleanUrl)) {
      setError({ code: "UNSUPPORTED_URL" });
      return;
    }

    setLoading(true);
    setError(null);
    setInfo(null);
    setJob(null);
    setJobError(null);
    setThumbnailError(false);
    setQuality("best");

    try {
      const response = await fetch("/api/info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: cleanUrl }),
      });
      const data = await response.json();
      if (!response.ok) throw new ApiError(data.error || t.errors.INFO_FAILED, data.errorCode);
      setInfo(data);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
    } catch (caught) {
      if (caught instanceof ApiError) setError({ code: caught.code, text: caught.message });
      else setError({ code: "NETWORK" });
    } finally {
      setLoading(false);
    }
  }

  async function pasteLink() {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) return setToast("CLIPBOARD_EMPTY");
      setUrl(text.trim());
      setError(null);
      inputRef.current?.focus();
    } catch {
      setToast("CLIPBOARD_FAILED");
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
        .slice(0, 90) || t.defaultFileName;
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
        setJobError({ code: "SESSION_EXPIRED" });
        return;
      }
      const data: JobView = await response.json();
      setJob(data);

      if (data.status === "ready") {
        triggerFileDownload(jobId, title, selected);
        setToast("FILE_READY");
        return;
      }
      if (data.status === "error") {
        setJobError(
          data.errorCode || data.error ? { code: data.errorCode, text: data.error } : { code: "DOWNLOAD_FAILED" },
        );
        return;
      }
      if (data.status === "canceled") {
        setToast("CANCELED");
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
    setJobError(null);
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
      errorCode: null,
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
      if (!response.ok) throw new ApiError(data.error || t.errors.START_FAILED, data.errorCode);
      setJob(data);
      void pollJob(data.id, title, selected);
    } catch (caught) {
      setJob(null);
      if (caught instanceof ApiError) setJobError({ code: caught.code, text: caught.message });
      else setJobError({ code: "NETWORK" });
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
    setToast("CANCELED");
  }

  function retryDownload() {
    setJob(null);
    setJobError(null);
    void startDownload(lastQuality);
  }

  function useHistory(item: HistoryItem) {
    setUrl(item.url);
    setInfo(null);
    setJob(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => inputRef.current?.focus(), 400);
  }

  function clearHistory() {
    setHistory([]);
    try {
      localStorage.removeItem("nazzil-history-v1");
    } catch {}
    setToast("HISTORY_CLEARED");
  }

  return (
    <div className="site-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="header">
        <div className="container header-inner">
          <a className="brand" href="#" aria-label={t.homeAria}>
            <span className="brand-mark"><Download size={23} strokeWidth={2.5} /></span>
            <span className="brand-word">{t.brandWord}</span>
            <span className="pro-badge">{t.proBadge}</span>
          </a>
          <nav className="nav-links" aria-label={t.navAria}>
            <a href="#features">{t.navFeatures}</a>
            <a href="#how">{t.navHow}</a>
            <a href="#faq">{t.navFaq}</a>
          </nav>
          <div className="header-actions">
            <div className="safe-pill"><span className="status-dot" /><span>{t.live}</span></div>
            <button
              type="button"
              className="lang-switch"
              onClick={toggleLang}
              aria-label={t.switchAria}
              lang={lang === "ar" ? "en" : "ar"}
              dir={lang === "ar" ? "ltr" : "rtl"}
            >
              <Globe size={14} />
              <span>{t.switchLabel}</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero container">
          <div className="hero-badge"><Sparkles size={15} /> {t.heroBadge}</div>
          <h1>{t.heroTitle1}<br /><span>{t.heroTitle2}</span></h1>
          <p className="hero-description">
            {t.heroDesc1}
            <br className="desktop-break" /> {t.heroDesc2}
          </p>

          <div className="platforms" aria-label={t.platformsAria}>
            {(Object.keys(platformMeta) as Platform[])
              .filter((key) => key !== "other")
              .map((key) => {
                const item = platformMeta[key];
                const Icon = item.icon;
                return (
                  <div className={`platform-chip ${detected === key ? "active" : ""}`} key={key}>
                    <Icon size={19} style={{ color: item.color }} />
                    <span>{t.platforms[key]}</span>
                  </div>
                );
              })}
            <div className="platform-chip more-chip"><Zap size={17} /> <span>{t.morePlatforms}</span></div>
          </div>

          <div className="downloader-card">
            <form onSubmit={fetchInfo}>
              <label htmlFor="video-url">{t.urlLabel}</label>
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
                      if (error) setError(null);
                    }}
                    placeholder="https://www.youtube.com/watch?v=..."
                    autoComplete="off"
                    spellCheck={false}
                    aria-describedby={error ? "url-error" : undefined}
                  />
                  {url && (
                    <button className="clear-input" type="button" onClick={() => { setUrl(""); setError(null); inputRef.current?.focus(); }} aria-label={t.clearAria}>
                      <X size={17} />
                    </button>
                  )}
                </div>
                <button className="paste-button" type="button" onClick={pasteLink}>
                  <ClipboardPaste size={18} /> <span>{t.paste}</span>
                </button>
                <button className="fetch-button" type="submit" disabled={loading}>
                  {loading ? <LoaderCircle className="spin" size={20} /> : <Download size={20} />}
                  <span>{loading ? t.fetching : t.fetch}</span>
                </button>
              </div>
            </form>

            {error && (
              <div className="error-box" id="url-error" role="alert">
                <AlertCircle size={19} />
                <span>{errorMessage(t, error)}</span>
              </div>
            )}

            <div className="privacy-line">
              <ShieldCheck size={15} />
              <span>{t.privacy1}</span>
              <span className="line-separator" />
              <span>{t.privacy2}</span>
            </div>
          </div>
        </section>

        {loading && (
          <section className="container result-section" aria-label={t.loadingAria}>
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
                <span className="ready-badge"><CheckCircle2 size={14} /> {t.readyBadge}</span>
                {formatDuration(info.duration) && <span className="duration-badge">{formatDuration(info.duration)}</span>}
                <span className="play-mark"><Play size={23} fill="currentColor" /></span>
              </div>

              <div className="video-details">
                <div className="video-platform">
                  {(() => {
                    const meta = platformMeta[info.platform] || platformMeta.other;
                    const Icon = meta.icon;
                    return <><Icon size={16} style={{ color: meta.color }} /> {t.platforms[info.platform] || t.platforms.other}</>;
                  })()}
                </div>
                <h2>{info.title}</h2>
                <div className="video-meta">
                  {info.uploader && <span className="uploader">{info.uploader}</span>}
                  {info.viewCount !== null && <span><Eye size={15} /> {compactNumber(info.viewCount, t.locale)}</span>}
                  {info.likeCount !== null && <span><ThumbsUp size={14} /> {compactNumber(info.likeCount, t.locale)}</span>}
                  {info.duration && <span><Clock3 size={14} /> {formatDuration(info.duration)}</span>}
                </div>

                <div className="quality-heading">
                  <strong>{t.chooseHeading}</strong>
                  <span>{t.chooseSub}</span>
                </div>
                <div className="quality-grid">
                  {qualityOptions.map((value) => {
                    const item = t.quality[value] || { title: `${value}p`, subtitle: t.qualityFallbackSub };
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
                      <strong>{t.compatTitle} <span className="ltr-inline">H.264</span></strong>
                      <small>{t.compatDesc}</small>
                    </span>
                  </label>
                )}

                {!job && (
                  <button className="download-button" type="button" onClick={() => startDownload()} disabled={busy}>
                    <Download size={22} />
                    <span>{quality === "audio" ? t.downloadAudio : t.downloadVideo}</span>
                    <Chevron size={20} />
                  </button>
                )}

                {job && busy && (
                  <div className="progress-panel" role="status" aria-live="polite">
                    <div className="progress-top">
                      <span className="progress-stage">
                        {job.id === "pending" ? t.preparing : t.stages[job.stage]}
                        {job.status === "queued" && job.id !== "pending" ? t.waitingSuffix : ""}
                      </span>
                      <span className="progress-percent">{Math.round(job.progress)}%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${Math.max(2, Math.min(100, job.progress))}%` }} />
                    </div>
                    <div className="progress-stats">
                      <span><Zap size={13} /> {job.speed || "—"}</span>
                      <span><Clock3 size={13} /> {t.etaLabel} {job.eta || "—"}</span>
                      <span><FileVideo size={13} /> {job.downloaded || "—"}{job.total ? ` / ${job.total}` : ""}</span>
                    </div>
                    <button className="cancel-button" type="button" onClick={cancelDownload} disabled={job.id === "pending"}>
                      <X size={15} /> {t.cancel}
                    </button>
                  </div>
                )}

                {job && job.status === "ready" && (
                  <div className="done-panel">
                    <div className="done-copy">
                      <CheckCircle2 size={20} />
                      <span>
                        {t.readyLine(job.fileName ? job.fileName.slice(0, 42) : t.fileFallback, job.fileSize ? formatBytes(job.fileSize, t.bytes) || "" : "")}
                      </span>
                    </div>
                    <div className="done-actions">
                      <button type="button" className="download-button small" onClick={() => startDownload(lastQuality)}>
                        <RefreshCw size={17} /> {t.again}
                      </button>
                      <button type="button" className="ghost-button" onClick={() => setJob(null)}>{t.otherQuality}</button>
                    </div>
                  </div>
                )}

                {jobError && (
                  <div className="error-box job-error" role="alert">
                    <AlertCircle size={19} />
                    <div className="job-error-body">
                      <span>{errorMessage(t, jobError)}</span>
                      <button type="button" className="retry-button" onClick={retryDownload}>
                        <RefreshCw size={14} /> {t.retry}
                      </button>
                    </div>
                  </div>
                )}

                <p className="download-hint"><ShieldCheck size={14} /> {t.hint}</p>
              </div>
            </div>
          </section>
        )}

        {history.length > 0 && (
          <section className="container history-section">
            <div className="section-heading compact-heading">
              <div><span className="eyebrow"><History size={15} /> {t.historyEyebrow}</span><h2>{t.historyTitle}</h2></div>
              <button className="text-button" onClick={clearHistory}><Trash2 size={15} /> {t.historyClear}</button>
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
                    <span className="history-copy"><strong>{item.title}</strong><small><Icon size={12} style={{ color: meta.color }} /> {t.platforms[item.platform] || t.platforms.other} · {t.quality[item.quality]?.title || item.quality}</small></span>
                    <Chevron className="history-arrow" size={18} />
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <section className="container features-section" id="features">
          <div className="section-heading">
            <span className="eyebrow"><Zap size={15} /> {t.featuresEyebrow}</span>
            <h2>{t.featuresTitle}</h2>
            <p>{t.featuresSub}</p>
          </div>
          <div className="features-grid">
            {t.features.map((feature, index) => {
              const { icon: Icon, tone } = featureIcons[index] || featureIcons[0];
              return (
                <article className="feature-card" key={feature.title}>
                  <span className={`feature-icon ${tone}`}><Icon size={24} /></span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="container how-section" id="how">
          <div className="section-heading"><span className="eyebrow">{t.howEyebrow}</span><h2>{t.howTitle}</h2></div>
          <div className="steps-grid">
            {t.steps.map((step, index) => (
              <article key={step.title}>
                <span className="step-number">{String(index + 1).padStart(2, "0")}</span>
                <div><h3>{step.title}</h3><p>{step.text}</p></div>
              </article>
            ))}
          </div>
        </section>

        <section className="container faq-section" id="faq">
          <div className="section-heading"><span className="eyebrow">{t.faqEyebrow}</span><h2>{t.faqTitle}</h2></div>
          <div className="faq-list">
            {t.faqs.map((item) => (
              <details key={item.q}>
                <summary>{item.q}<Chevron size={19} /></summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-top">
            <a className="brand footer-brand" href="#"><span className="brand-mark"><Download size={19} /></span><span className="brand-word">{t.brandWord}</span></a>
            <div className="footer-credit">
              <a href={`https://github.com/${BRAND.handle}`} target="_blank" rel="noopener noreferrer">
                {t.madeBy(BRAND.owner, BRAND.handle)}
              </a>
              <a href={BRAND.repo} target="_blank" rel="noopener noreferrer"><GitBranch size={12} /> {t.source}</a>
              <span className="version-tag" dir="ltr">v{BRAND.version}</span>
            </div>
          </div>
          <div className="footer-bottom">
            <p>{t.legal}</p>
            <span>{t.rights(BRAND.year, t.brandWord)}</span>
          </div>
        </div>
      </footer>

      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={20} />
          <span>{t.toasts[toast] ?? toast}</span>
          <button onClick={() => setToast(null)} aria-label={t.closeToast}><X size={16} /></button>
        </div>
      )}
    </div>
  );
}
