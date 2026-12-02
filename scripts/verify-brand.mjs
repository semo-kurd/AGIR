#!/usr/bin/env node
/**
 * حارس التوقيع: يفشل البناء إذا أُزيلت هوية المؤلف من الواجهة أو الوثائق.
 * أي شخص ينسخ المشروع وينسبه لنفسه سيصطدم بهذا الفحص (وهو مذكور في README).
 */
import { readFileSync } from "node:fs";

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const failures = [];
const warnings = [];

const brand = read("src/lib/brand.ts");
const page = read("src/app/page.tsx");
const layout = read("src/app/layout.tsx");
const readme = read("README.md");
const license = read("LICENSE");
const pkg = JSON.parse(read("package.json"));

if (!/export const BRAND = \{/.test(brand)) failures.push("src/lib/brand.ts: كائن BRAND مفقود");
if (!/owner:\s*"[^"]+"/.test(brand)) failures.push("src/lib/brand.ts: حقل owner مفقود");
if (!/handle:\s*"[^"]+"/.test(brand)) failures.push("src/lib/brand.ts: حقل handle مفقود");
if (!/BRAND\.owner/.test(page)) failures.push("src/app/page.tsx: توقيع المؤلف غير معروض");
if (!/BRAND\.repo/.test(page)) failures.push("src/app/page.tsx: رابط المستودع غير معروض");
if (!/authors:\s*\[/.test(layout)) failures.push("src/app/layout.tsx: بيانات المؤلف في metadata مفقودة");
if (!/المالك والمؤلف/.test(readme)) failures.push("README.md: قسم المؤلف مفقود");
if (!/Copyright \(c\)/.test(license)) failures.push("LICENSE: سطر حقوق النشر مفقود");
if (!pkg.author) failures.push("package.json: حقل author مفقود");
if (!pkg.repository?.url) failures.push("package.json: حقل repository مفقود");

if (/github-username/.test(brand) || /اسمك الكامل/.test(brand)) {
  warnings.push('الهوية لا تزال افتراضية — شغّل: node scripts/set-owner.mjs "الاسم" "المعرّف"');
}

for (const warning of warnings) console.warn(`⚠ ${warning}`);

if (failures.length) {
  console.error("\n✗ فحص التوقيع فشل:");
  for (const failure of failures) console.error(`  - ${failure}`);
  console.error("\nإزالة توقيع المؤلف تمنع قبول المساهمة. راجع src/lib/brand.ts");
  process.exit(1);
}

console.log(`✓ التوقيع موجود: ${brand.match(/owner: "([^"]+)"/)?.[1]} (@${brand.match(/handle: "([^"]+)"/)?.[1]}) · بصمة ${brand.match(/fingerprint: "([^"]+)"/)?.[1]}`);
