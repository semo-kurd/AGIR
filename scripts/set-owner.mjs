#!/usr/bin/env node
/**
 * يضبط هوية المالك في كل مكان بأمر واحد:
 *   node scripts/set-owner.mjs "اسمك الكامل" "github-username"
 *
 * يحدّث: src/lib/brand.ts · package.json · LICENSE · AUTHORS.md · README.md · README.en.md
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const [name, handle] = process.argv.slice(2);

if (!name || !handle) {
  console.error('الاستخدام: node scripts/set-owner.mjs "الاسم الكامل" "معرّف-جيتهاب"');
  process.exit(1);
}
if (!/^[A-Za-z0-9-]{1,39}$/.test(handle)) {
  console.error("معرّف GitHub يجب أن يكون أحرفًا إنجليزية وأرقامًا وشرطات فقط.");
  process.exit(1);
}

const root = process.cwd();
const repoUrl = `https://github.com/${handle}/nazzil`;

function edit(relativePath, replacer) {
  const file = path.join(root, relativePath);
  const before = readFileSync(file, "utf8");
  const after = replacer(before);
  if (after === before) {
    console.warn(`… لا تغيير في ${relativePath}`);
    return;
  }
  writeFileSync(file, after);
  console.log(`✓ ${relativePath}`);
}

// 1) هوية الواجهة
edit("src/lib/brand.ts", (text) =>
  text
    .replace(/owner: "[^"]*"/, `owner: "${name}"`)
    .replace(/handle: "[^"]*"/, `handle: "${handle}"`)
    .replace(/repo: "[^"]*"/, `repo: "${repoUrl}"`),
);

// 2) بيانات الحزمة
edit("package.json", (text) => {
  const pkg = JSON.parse(text);
  pkg.author = `${name} (https://github.com/${handle})`;
  pkg.repository = { type: "git", url: `git+${repoUrl}.git` };
  pkg.bugs = { url: `${repoUrl}/issues` };
  pkg.homepage = `${repoUrl}#readme`;
  return `${JSON.stringify(pkg, null, 2)}\n`;
});

// 3) الترخيص
edit("LICENSE", (text) =>
  text.replace(/^Copyright \(c\) .*$/m, `Copyright (c) 2026 ${name} (@${handle})`),
);

// 4) ملف المؤلفين
writeFileSync(
  path.join(root, "AUTHORS.md"),
  `# المؤلفون\n\n- **${name}** — المالك والمؤلف الأصلي — [@${handle}](https://github.com/${handle})\n\nالمشروع: ${repoUrl}\n`,
);
console.log("✓ AUTHORS.md");

// 5) الوثائق
edit("README.md", (text) =>
  text
    .replace(/(<!-- OWNER:START -->)[\s\S]*?(<!-- OWNER:END -->)/, `<!-- OWNER:START -->\n**المالك والمؤلف:** ${name} — [@${handle}](https://github.com/${handle}) · **المستودع:** ${repoUrl}\n<!-- OWNER:END -->`)
    .replace(/github-username/g, handle),
);

edit("README.en.md", (text) =>
  text.replace(
    /(<!-- OWNER:START -->)[\s\S]*?(<!-- OWNER:END -->)/,
    `<!-- OWNER:START -->\n**Owner & author:** ${name} — [@${handle}](https://github.com/${handle}) · **Repository:** ${repoUrl}\n<!-- OWNER:END -->`,
  ),
);

console.log(`\nتم ضبط الهوية على: ${name} (@${handle})`);
