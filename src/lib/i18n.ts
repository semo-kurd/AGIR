/**
 * نصوص الواجهة بلغتين: العربية والإنجليزية.
 * Interface strings in two languages: Arabic and English.
 */

export type Lang = "ar" | "en";
export type PlatformKey = "youtube" | "instagram" | "facebook" | "tiktok" | "other";

const ar = {
  lang: "ar" as Lang,
  dir: "rtl" as "rtl" | "ltr",
  locale: "ar",
  title: "نَزّل — تحميل الفيديوهات بجودة عالية",
  brandWord: "نَزّل",
  proBadge: "احترافي",
  homeAria: "نَزّل — الصفحة الرئيسية",
  navAria: "التنقل الرئيسي",
  navFeatures: "المميزات",
  navHow: "طريقة الاستخدام",
  navFaq: "الأسئلة الشائعة",
  live: "يعمل الآن",
  switchLabel: "English",
  switchAria: "التبديل إلى الإنجليزية",
  madeByWord: "صُنع بواسطة",

  heroBadge: "سريع، بسيط، وبجودة أصلية",
  heroTitle1: "الفيديو اللي تحبه،",
  heroTitle2: "محفوظ عندك.",
  heroDesc1: "حمّل الفيديوهات العامة من منصاتك المفضلة بجودات متعددة،",
  heroDesc2: "أو استخرج الصوت MP3 — بدون برامج أو تسجيل حساب.",
  platformsAria: "المنصات المدعومة",
  morePlatforms: "+ منصات أخرى",
  platforms: {
    youtube: "يوتيوب",
    instagram: "إنستغرام",
    facebook: "فيسبوك",
    tiktok: "تيك توك",
    other: "منصة أخرى",
  } as Record<PlatformKey, string>,

  urlLabel: "رابط الفيديو",
  paste: "لصق",
  fetching: "جارٍ الجلب…",
  fetch: "جلب الفيديو",
  clearAria: "مسح الرابط",
  privacy1: "لا نحتفظ بالفيديوهات أو بروابطك بعد اكتمال التحميل",
  privacy2: "المحتوى العام فقط",
  loadingAria: "جارٍ تحميل المعلومات",

  readyBadge: "جاهز للتحميل",
  chooseHeading: "اختر الصيغة والجودة",
  chooseSub: "MP4 فيديو · MP3 صوت",
  compatTitle: "توافق أقصى",
  compatDesc: "حوّل الفيديو لصيغة تعمل على كل الأجهزة — أبطأ قليلًا وحجم أكبر",
  downloadAudio: "تحميل الصوت MP3",
  downloadVideo: "تحميل الفيديو الآن",
  preparing: "جارٍ تجهيز الطلب…",
  waitingSuffix: " (في الانتظار)",
  etaLabel: "متبقٍ",
  cancel: "إلغاء التحميل",
  readyLine: (name: string, size: string) => `جاهز — ${name}${size ? ` (${size})` : ""}`,
  fileFallback: "الملف",
  again: "تحميل مرة أخرى",
  otherQuality: "اختيار جودة أخرى",
  retry: "إعادة المحاولة",
  hint: "يُحذف الملف المؤقت من الخادم بعد إرسال التحميل",

  historyEyebrow: "محفوظ على جهازك",
  historyTitle: "آخر التحميلات",
  historyClear: "مسح السجل",

  featuresEyebrow: "مصمم ليكون سهلًا وقويًا",
  featuresTitle: "كل ما تحتاجه، بدون تعقيد",
  featuresSub: "من الرابط إلى الملف الجاهز في ثلاث خطوات بسيطة.",
  features: [
    { title: "جودات متعددة", text: "اختر الدقة المناسبة لك، من أحجام خفيفة حتى 4K عندما تتوفر في الفيديو الأصلي." },
    { title: "استخراج الصوت", text: "حوّل الفيديو إلى ملف MP3 بجودة عالية واحتفظ بالمقاطع والبودكاست المفضلة." },
    { title: "تحميل لا يستسلم", text: "محاولات متعددة تلقائيًا، واستكمال التحميل، وتقدّم مباشر مع إمكانية الإلغاء في أي لحظة." },
    { title: "خصوصية أوضح", text: "لا حسابات ولا كلمات مرور. تُعالج الملفات مؤقتًا وتُحذف بعد إرسالها إلى جهازك." },
    { title: "أكثر من أربع منصات", text: "يوتيوب وإنستغرام وفيسبوك وتيك توك، إضافة إلى X وريديت وفيميو وتويش وغيرها." },
    { title: "توافق أقصى", text: "وضع H.264 عند الحاجة ليعمل الفيديو على التلفاز والهواتف القديمة وبرامج المونتاج." },
  ],

  howEyebrow: "ثلاث خطوات فقط",
  howTitle: "كيف يعمل نَزّل؟",
  steps: [
    { title: "انسخ الرابط", text: "من يوتيوب أو إنستغرام أو فيسبوك أو تيك توك، انسخ رابط المنشور العام." },
    { title: "الصقه هنا", text: "سنجلب الغلاف والعنوان والجودات المتاحة تلقائيًا دون تسجيل دخول." },
    { title: "اختر وحمّل", text: "حدد جودة الفيديو أو صيغة MP3، وتابع التقدّم حتى يصل الملف إلى جهازك." },
  ],

  faqEyebrow: "معلومات مفيدة",
  faqTitle: "الأسئلة الشائعة",
  faqs: [
    {
      q: "هل يدعم الفيديوهات الخاصة أو المحمية؟",
      a: "لا. الأداة مصممة للمحتوى العام فقط، ولا تتجاوز تسجيل الدخول أو إعدادات الخصوصية أو إدارة الحقوق الرقمية.",
    },
    {
      q: "ماذا يحدث عند تعطّل التحميل في المنتصف؟",
      a: "يعيد المحرك المحاولة تلقائيًا عدة مرات، ويستكمل الأجزاء الناقصة قبل الدمج. وإن فشل، يظهر زر «إعادة المحاولة» مع سبب واضح.",
    },
    {
      q: "لماذا لا تظهر جميع الجودات لكل فيديو؟",
      a: "تعتمد الجودات على ما نشرته المنصة أصلًا. لا يمكن إنشاء دقة 4K حقيقية لفيديو رُفع بدقة أقل.",
    },
    {
      q: "هل يمكنني استخدام أي فيديو بعد تحميله؟",
      a: "التحميل لا ينقل ملكية المحتوى. تأكد من حصولك على إذن المالك أو وجود ترخيص يسمح بالاستخدام، خصوصًا عند إعادة النشر أو الاستخدام التجاري.",
    },
  ],

  madeBy: (owner: string, handle: string) => `صُنع بواسطة ${owner} (@${handle})`,
  source: "المصدر على GitHub",
  legal: "حمّل المحتوى الذي تملكه أو لديك إذن باستخدامه، واحترم حقوق صنّاع المحتوى.",
  rights: (year: number, name: string) => `© ${year} ${name} — جميع الحقوق محفوظة`,
  closeToast: "إغلاق التنبيه",

  defaultFileName: "فيديو",
  bytes: ["بايت", "كيلوبايت", "ميغابايت", "غيغابايت"],
  quality: {
    best: { title: "أفضل جودة", subtitle: "أعلى دقة متاحة" },
    "2160": { title: "4K فائقة الدقة", subtitle: "2160p" },
    "1440": { title: "2K عالية الدقة", subtitle: "1440p" },
    "1080": { title: "دقة كاملة", subtitle: "1080p" },
    "720": { title: "دقة عالية", subtitle: "720p" },
    "480": { title: "جودة متوسطة", subtitle: "480p" },
    "360": { title: "جودة خفيفة", subtitle: "360p" },
    "240": { title: "حجم صغير", subtitle: "240p" },
    audio: { title: "صوت MP3", subtitle: "استخراج الصوت فقط" },
  } as Record<string, { title: string; subtitle: string }>,
  qualityFallbackSub: "فيديو MP4",
  stages: {
    queued: "في قائمة الانتظار…",
    preparing: "جارٍ قراءة الرابط وتحديد الجودة…",
    downloading: "جارٍ تنزيل البيانات",
    merging: "جارٍ دمج الصوت مع الصورة",
    converting: "جارٍ التحويل للصيغة النهائية",
    finalizing: "لمسات أخيرة على الملف",
    done: "اكتمل التحميل",
  } as Record<string, string>,

  toasts: {
    FILE_READY: "الملف جاهز وبدأ التحميل إلى جهازك.",
    CANCELED: "تم إلغاء التحميل.",
    HISTORY_CLEARED: "تم مسح سجل التحميلات من هذا الجهاز.",
    CLIPBOARD_EMPTY: "الحافظة فارغة حاليًا.",
    CLIPBOARD_FAILED: "تعذر قراءة الحافظة. الصق الرابط يدويًا.",
  } as Record<string, string>,

  errors: {
    INVALID_URL: "الرابط غير صالح. تأكد من نسخه كاملًا ثم حاول مجددًا.",
    UNSUPPORTED_PLATFORM:
      "هذا الموقع غير مدعوم. المدعوم حاليًا: يوتيوب، إنستغرام، فيسبوك، تيك توك، ومنصات أخرى مثل X وريديت وفيميو وتويتر وتويش وساوندكلاود.",
    LIVE_NOT_SUPPORTED: "البث المباشر غير مدعوم. جرّب بعد انتهاء البث ونشر التسجيل.",
    TIMEOUT: "استغرق جلب الفيديو وقتًا طويلًا. أعد المحاولة، فالاتصال قد يتحسن.",
    BOT_CHECK:
      "يوتيوب رفض الطلب من عنوان الخادم (تحقق أمني). الحل: أضف ملف cookies.txt أو متغيّر YTDLP_PROXY، أو شغّل الأداة على جهازك/خادم بسرعة إنترنت سكنية.",
    AGE_RESTRICTED: "هذا الفيديو مقيّد بعمر معيّن ويحتاج ملف cookies من حساب مسجّل لتحميله.",
    PRIVATE:
      "هذا الفيديو خاص أو يتطلب تسجيل الدخول. المنشورات العامة فقط مدعومة؛ أضف cookies من حسابك إن كان المحتوى يخصك.",
    UNAVAILABLE: "الفيديو غير متاح، ربما حُذف أو فُرضت عليه قيود من المنصة.",
    NO_VIDEO: "لم نجد فيديو قابلًا للتحميل في هذا الرابط. تأكد أنه رابط منشور وليس حسابًا أو صفحة رئيسية.",
    BLOCKED: "المنصة تمنع تحميل هذا المحتوى بسبب قيود الناشر أو المنطقة.",
    NETWORK: "تعذّر الاتصال بالمصدر. تحقق من الشبكة وأعد المحاولة.",
    TOO_MANY_JOBS: "الخادم مشغول الآن. أعد المحاولة بعد قليل.",
    UNKNOWN: "تعذر إتمام العملية. تأكد أن الرابط عام وصحيح، ثم أعد المحاولة.",
    CANCELED: "تم إلغاء التحميل.",
    SESSION_EXPIRED: "انتهت جلسة التحميل. أعد المحاولة من جديد.",
    JOB_NOT_READY: "الملف غير متاح. أعد المحاولة.",
    FILE_GONE: "تعذر قراءة الملف المؤقت. أعد التحميل.",
    ENGINE_UNAVAILABLE: "أدوات المعالجة غير متاحة على الخادم.",
    INFO_FAILED: "تعذر جلب معلومات الفيديو.",
    START_FAILED: "تعذر بدء التحميل.",
    DOWNLOAD_FAILED: "تعذر إتمام التحميل. جرّب جودة أخرى أو أعد المحاولة.",
    UNEXPECTED: "حدث خطأ غير متوقع. حاول مجددًا.",
    EMPTY_URL: "الصق رابط الفيديو أولًا.",
    UNSUPPORTED_URL:
      "الرابط غير مدعوم. الصق رابطًا من يوتيوب أو إنستغرام أو فيسبوك أو تيك توك أو منصة مدعومة أخرى.",
  } as Record<string, string>,
  errorNote: "ملاحظة: يمكنك تفعيل cookies أو بروكسي من إعدادات الخادم ثم إعادة المحاولة.",
  errorNoteCodes: ["BOT_CHECK", "AGE_RESTRICTED", "PRIVATE", "BLOCKED"] as string[],
};

export type Dict = typeof ar;

const en: Dict = {
  lang: "en",
  dir: "ltr",
  locale: "en",
  title: "Nazzil — Download videos in high quality",
  brandWord: "Nazzil",
  proBadge: "PRO",
  homeAria: "Nazzil — Home",
  navAria: "Main navigation",
  navFeatures: "Features",
  navHow: "How it works",
  navFaq: "FAQ",
  live: "Online now",
  switchLabel: "العربية",
  switchAria: "Switch to Arabic",
  madeByWord: "Made by",

  heroBadge: "Fast, simple, original quality",
  heroTitle1: "The videos you love,",
  heroTitle2: "saved on your device.",
  heroDesc1: "Download public videos from your favorite platforms in multiple qualities,",
  heroDesc2: "or extract MP3 audio — no software and no account.",
  platformsAria: "Supported platforms",
  morePlatforms: "+ more platforms",
  platforms: {
    youtube: "YouTube",
    instagram: "Instagram",
    facebook: "Facebook",
    tiktok: "TikTok",
    other: "Other platform",
  },

  urlLabel: "Video link",
  paste: "Paste",
  fetching: "Fetching…",
  fetch: "Get video",
  clearAria: "Clear link",
  privacy1: "We don't keep your videos or links after the download finishes",
  privacy2: "Public content only",
  loadingAria: "Loading information",

  readyBadge: "Ready to download",
  chooseHeading: "Choose format and quality",
  chooseSub: "MP4 video · MP3 audio",
  compatTitle: "Maximum compatibility",
  compatDesc: "Convert the video to a format that plays on every device — a bit slower and larger",
  downloadAudio: "Download MP3 audio",
  downloadVideo: "Download video now",
  preparing: "Preparing your request…",
  waitingSuffix: " (waiting)",
  etaLabel: "ETA",
  cancel: "Cancel download",
  readyLine: (name, size) => `Ready — ${name}${size ? ` (${size})` : ""}`,
  fileFallback: "the file",
  again: "Download again",
  otherQuality: "Choose another quality",
  retry: "Try again",
  hint: "The temporary file is deleted from the server once the download is sent",

  historyEyebrow: "Saved on your device",
  historyTitle: "Recent downloads",
  historyClear: "Clear history",

  featuresEyebrow: "Built to be easy and powerful",
  featuresTitle: "Everything you need, no complexity",
  featuresSub: "From link to finished file in three simple steps.",
  features: [
    { title: "Multiple qualities", text: "Pick the resolution that suits you, from light sizes up to 4K when the original video offers it." },
    { title: "Audio extraction", text: "Turn the video into a high-quality MP3 file and keep your favorite clips and podcasts." },
    { title: "A download that doesn't give up", text: "Automatic retries, resumable downloads, live progress, and the option to cancel at any moment." },
    { title: "Clearer privacy", text: "No accounts and no passwords. Files are processed temporarily and deleted after they are sent to your device." },
    { title: "More than four platforms", text: "YouTube, Instagram, Facebook and TikTok, plus X, Reddit, Vimeo, Twitch and more." },
    { title: "Maximum compatibility", text: "An H.264 mode when you need the video to play on TVs, older phones and editing software." },
  ],

  howEyebrow: "Just three steps",
  howTitle: "How does Nazzil work?",
  steps: [
    { title: "Copy the link", text: "From YouTube, Instagram, Facebook or TikTok, copy the link to the public post." },
    { title: "Paste it here", text: "We'll fetch the thumbnail, title and available qualities automatically — no sign-in needed." },
    { title: "Choose and download", text: "Pick the video quality or MP3 format, and follow the progress until the file reaches your device." },
  ],

  faqEyebrow: "Useful information",
  faqTitle: "Frequently asked questions",
  faqs: [
    {
      q: "Does it support private or protected videos?",
      a: "No. The tool is built for public content only, and it does not bypass sign-in, privacy settings or digital rights management.",
    },
    {
      q: "What happens if the download stops halfway?",
      a: "The engine retries automatically several times and resumes the missing parts before merging. If it still fails, a “Try again” button appears with a clear reason.",
    },
    {
      q: "Why don't all qualities appear for every video?",
      a: "Qualities depend on what the platform published. A real 4K resolution cannot be created for a video uploaded at a lower resolution.",
    },
    {
      q: "Can I use any video after downloading it?",
      a: "Downloading does not transfer ownership of the content. Make sure you have the owner's permission or a license that allows the use, especially for republishing or commercial use.",
    },
  ],

  madeBy: (owner, handle) => `Made by ${owner} (@${handle})`,
  source: "Source on GitHub",
  legal: "Download only content you own or have permission to use, and respect creators' rights.",
  rights: (year, name) => `© ${year} ${name} — All rights reserved`,
  closeToast: "Close notification",

  defaultFileName: "video",
  bytes: ["B", "KB", "MB", "GB"],
  quality: {
    best: { title: "Best quality", subtitle: "Highest available resolution" },
    "2160": { title: "4K Ultra HD", subtitle: "2160p" },
    "1440": { title: "2K QHD", subtitle: "1440p" },
    "1080": { title: "Full HD", subtitle: "1080p" },
    "720": { title: "HD", subtitle: "720p" },
    "480": { title: "Medium quality", subtitle: "480p" },
    "360": { title: "Light quality", subtitle: "360p" },
    "240": { title: "Small size", subtitle: "240p" },
    audio: { title: "MP3 audio", subtitle: "Extract audio only" },
  },
  qualityFallbackSub: "MP4 video",
  stages: {
    queued: "In the queue…",
    preparing: "Reading the link and picking qualities…",
    downloading: "Downloading data",
    merging: "Merging audio and video",
    converting: "Converting to the final format",
    finalizing: "Final touches on the file",
    done: "Download complete",
  },

  toasts: {
    FILE_READY: "Your file is ready and the download has started.",
    CANCELED: "Download canceled.",
    HISTORY_CLEARED: "Download history was cleared from this device.",
    CLIPBOARD_EMPTY: "Your clipboard is empty right now.",
    CLIPBOARD_FAILED: "Couldn't read the clipboard. Paste the link manually.",
  },

  errors: {
    INVALID_URL: "This link is invalid. Make sure you copied all of it, then try again.",
    UNSUPPORTED_PLATFORM:
      "This site isn't supported. Currently supported: YouTube, Instagram, Facebook, TikTok, and other platforms such as X, Reddit, Vimeo, Twitter, Twitch and SoundCloud.",
    LIVE_NOT_SUPPORTED: "Live streams aren't supported. Try again after the stream ends and the recording is posted.",
    TIMEOUT: "Fetching the video took too long. Try again — the connection may improve.",
    BOT_CHECK:
      "YouTube rejected the request from the server address (security check). Fix: add a cookies.txt file or the YTDLP_PROXY variable, or run the tool on your own device or a server with a residential connection.",
    AGE_RESTRICTED: "This video is age-restricted and needs a cookies file from a signed-in account.",
    PRIVATE:
      "This video is private or requires signing in. Only public posts are supported; add cookies from your account if the content is yours.",
    UNAVAILABLE: "The video isn't available. It may have been deleted or restricted by the platform.",
    NO_VIDEO: "We couldn't find a downloadable video at this link. Make sure it's a post link, not a profile or home page.",
    BLOCKED: "The platform blocks downloading this content because of publisher or regional restrictions.",
    NETWORK: "Couldn't reach the source. Check your connection and try again.",
    TOO_MANY_JOBS: "The server is busy right now. Please try again shortly.",
    UNKNOWN: "The operation couldn't be completed. Make sure the link is public and correct, then try again.",
    CANCELED: "Download canceled.",
    SESSION_EXPIRED: "The download session expired. Please start again.",
    JOB_NOT_READY: "The file isn't available. Please try again.",
    FILE_GONE: "Couldn't read the temporary file. Please download again.",
    ENGINE_UNAVAILABLE: "The processing tools aren't available on the server.",
    INFO_FAILED: "Couldn't fetch the video information.",
    START_FAILED: "Couldn't start the download.",
    DOWNLOAD_FAILED: "The download couldn't be completed. Try another quality or try again.",
    UNEXPECTED: "Something unexpected happened. Please try again.",
    EMPTY_URL: "Paste the video link first.",
    UNSUPPORTED_URL:
      "This link isn't supported. Paste a link from YouTube, Instagram, Facebook, TikTok, or another supported platform.",
  },
  errorNote: "Note: you can enable cookies or a proxy in the server settings, then try again.",
  errorNoteCodes: ["BOT_CHECK", "AGE_RESTRICTED", "PRIVATE", "BLOCKED"],
};

export const dictionaries: Record<Lang, Dict> = { ar, en };

/** Resolves an error (code + optional server text) into a message in the active language. */
export function errorMessage(dict: Dict, error: { code?: string | null; text?: string | null }): string {
  const code = error.code || "";
  const base = dict.errors[code] ?? error.text ?? dict.errors.UNKNOWN;
  return dict.errorNoteCodes.includes(code) ? `${base}\n${dict.errorNote}` : base;
}
