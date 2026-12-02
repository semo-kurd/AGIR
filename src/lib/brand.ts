/**
 * هوية المشروع والتوقيع.
 * عدّل `owner` و`handle` في مكان واحد فقط، وينتشر التوقيع على الواجهة والوثائق والـ metadata.
 */
export const BRAND = {
  name: "نَزّل",
  latin: "Nazzil",
  tagline: "حمّل الفيديوهات بجودة عالية",
  version: "1.0.0",
  fingerprint: "06de389540e8",
  year: 2026,
  owner: "semoheva123",
  handle: "semoheva123",
  repo: "https://github.com/semoheva123/nazzil",
  license: "MIT",
} as const;

export const CREDIT = `${BRAND.name} · صُنع بواسطة ${BRAND.owner} (@${BRAND.handle})`;
