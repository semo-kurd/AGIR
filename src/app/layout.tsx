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
  title: "AGIR آغر — تحميل الفيديو والصوت وأدوات ذكية",
  description:
    "آغر AGIR منصة متعددة اللغات لتحميل الفيديوهات العامة واستخراج الصوت MP3، مع أدوات اختيارية للنصوص والملخصات والترجمة.",
  applicationName: "AGIR · آغر",
  robots: { index: true, follow: true },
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
  metadataBase: new URL("https://agir.cloudzyro.app"),
  openGraph: {
    title: "AGIR — One link. More possibilities.",
    description: "Download public videos, extract audio and explore smart content tools. Available in Kurmanji, Arabic and English.",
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({"@context":"https://schema.org","@type":"WebSite",name:"AGIR",alternateName:"آغر",url:"https://agir.cloudzyro.app/",description:"A multilingual platform for public video downloads, audio and optional smart content tools.",inLanguage:["ar","en","ku"]}).replace(/</g,"\\u003c")}} />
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