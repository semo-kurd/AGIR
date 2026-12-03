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
  metadataBase: new URL("https://nazzil.cloudzyro.app"),
  openGraph: {
    title: "AGIR — One link. More possibilities.",
    description: "Download public videos, extract audio and explore smart content tools. Available in Kurmanji, Arabic and English.",
    url: "/",
    siteName: "AGIR · آغر",
    type: "website",
    locale: "en_US",
    images: [{ url: "/brand/agir-social-v1.jpg", width: 1200, height: 630, type: "image/jpeg", alt: "AGIR — One link. More possibilities. A glowing flame on a dark background." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AGIR — One link. More possibilities.",
    description: "Download public videos, extract audio and explore smart content tools.",
    images: [{ url: "/brand/agir-social-v1.jpg", alt: "AGIR — One link. More possibilities. A glowing flame on a dark background." }],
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