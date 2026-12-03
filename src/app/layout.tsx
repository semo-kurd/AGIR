import type { Metadata, Viewport } from "next";
import { Tajawal } from "next/font/google";
import { BRAND } from "@/core/brand";
import "./globals.css";

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700", "800", "900"],
  display: "swap",
  variable: "--font-tajawal",
});

export const metadata: Metadata = {
  title: `${BRAND.name} — تحميل الفيديوهات بجودة عالية`,
  description:
    "حمّل الفيديوهات العامة من يوتيوب وإنستغرام وفيسبوك وتيك توك، أو استخرج الصوت بصيغة MP3.",
  applicationName: BRAND.name,
  manifest: "/manifest.webmanifest",
  icons: { icon: "/brand/agir-flame-icon-192.png", apple: "/brand/agir-flame-icon-192.png" },
  appleWebApp: { capable: true, title: "آغر" },
  keywords: [
    "تحميل فيديو",
    "يوتيوب",
    "تيك توك",
    "إنستغرام",
    "فيسبوك",
    "MP3",
    "video downloader",
    "YouTube",
    "TikTok",
    "Instagram",
    "Facebook",
  ],
  authors: [{ name: BRAND.owner, url: `https://github.com/${BRAND.handle}` }],
  creator: BRAND.owner,
  publisher: BRAND.owner,
  metadataBase: new URL(BRAND.repo),
  openGraph: {
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: "تحميل فيديوهات عامة من أربع منصات وأكثر، بجودات متعددة أو MP3.",
    url: BRAND.repo,
    siteName: BRAND.name,
    type: "website",
    locale: "ar_AR",
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: "منصة متعددة اللغات لتحميل الفيديوهات العامة وأدوات المحتوى الذكية.",
  },
  other: {
    author: BRAND.owner,
  },
};

export const viewport: Viewport = {
  themeColor: "#100907",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={tajawal.variable}>
        {/* يطبّق اللغة المحفوظة قبل الرسم لتفادي وميض الاتجاه */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var l=localStorage.getItem('nazzil-lang');if(l==='en'||l==='ku'){document.documentElement.lang=l;document.documentElement.dir='ltr';}if(localStorage.getItem('nazzil-lab-focus')==='on'){document.documentElement.classList.add('nazzil-focus-experiment');}}catch(e){}",
          }}
        />
        {children}
      </body>
    </html>
  );
}