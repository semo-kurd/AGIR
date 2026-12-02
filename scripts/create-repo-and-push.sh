#!/usr/bin/env bash
# ينشئ المستودع على GitHub ويرفع المشروع — كله من الطرفية، بدون فتح المتصفح.
# التوكن لا يُخزَّن في أي ملف ولا في رابط remote: يبقى في متغيّر بيئة لهذه الجلسة فقط.
#
# الاستخدام:
#   ./scripts/create-repo-and-push.sh                 # يسألك عن التوكن ويُنشئ مستودعًا باسم nazzil (عام)
#   ./scripts/create-repo-and-push.sh my-repo private
#   GITHUB_TOKEN=... ./scripts/create-repo-and-push.sh
set -euo pipefail

REPO_NAME="${1:-nazzil}"
VISIBILITY="${2:-public}"

command -v git >/dev/null || { echo "✗ git غير مثبت"; exit 1; }
command -v curl >/dev/null || { echo "✗ curl غير مثبت"; exit 1; }
git rev-parse --git-dir >/dev/null 2>&1 || { echo "✗ شغّل السكربت من داخل مجلد المشروع"; exit 1; }

if [ "$VISIBILITY" = "private" ]; then PRIVATE="true"; else PRIVATE="false"; fi

if [ -z "${GITHUB_TOKEN:-}" ]; then
  printf 'الصق التوكن ثم Enter (لن يظهر على الشاشة): '
  read -r -s GITHUB_TOKEN
  echo
  export GITHUB_TOKEN
fi

echo "→ التحقق من التوكن…"
USER_JSON=$(curl -fsS -H "Authorization: Bearer $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" https://api.github.com/user) || {
  echo "✗ التوكن غير صالح أو منتهي. أنشئ واحدًا جديدًا من: https://github.com/settings/tokens/new"
  exit 1
}
USER_LOGIN=$(printf '%s' "$USER_JSON" | python3 -c 'import json,sys;print(json.load(sys.stdin)["login"])')
echo "✓ مسجّل كـ $USER_LOGIN"

echo "→ إنشاء المستودع $REPO_NAME ($VISIBILITY)…"
CODE=$(curl -sS -o /tmp/gh-repo.json -w '%{http_code}' -X POST \
  -H "Authorization: Bearer $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -d "{\"name\":\"$REPO_NAME\",\"private\":$PRIVATE,\"description\":\"أداة عربية لتحميل الفيديوهات العامة — Next.js + yt-dlp + FFmpeg\"}" \
  https://api.github.com/user/repos)

case "$CODE" in
  201) echo "✓ أُنشئ المستودع" ;;
  422) echo "• المستودع موجود مسبقًا، سأتابع الرفع إليه" ;;
  *)   echo "✗ فشل إنشاء المستودع (HTTP $CODE):"; cat /tmp/gh-repo.json; exit 1 ;;
esac

# التوقيع: يستخدم الاسم من إعداد git، أو معرّف GitHub إن لم يكن مضبوطًا
if command -v node >/dev/null 2>&1; then
  if grep -q 'github-username' src/lib/brand.ts 2>/dev/null; then
    OWNER_NAME=$(git config user.name || true)
    [ -z "$OWNER_NAME" ] && OWNER_NAME="$USER_LOGIN"
    echo "→ توقيع المشروع باسم $OWNER_NAME (@$USER_LOGIN)…"
    node scripts/set-owner.mjs "$OWNER_NAME" "$USER_LOGIN" | tail -2
    git add -A
    git -c commit.gpgsign=false commit -q -m "chore(brand): ضبط هوية المالك" || true
  fi
  echo "→ فحص التوقيع…"
  node scripts/verify-brand.mjs || { echo "✗ أصلح التوقيع قبل النشر"; exit 1; }
fi

REMOTE_URL="https://github.com/$USER_LOGIN/$REPO_NAME.git"
git remote remove origin 2>/dev/null || true
git remote add origin "$REMOTE_URL"

echo "→ رفع الفرع main…"
if ! git -c credential.helper='!f() { echo username=x-access-token; echo "password=$GITHUB_TOKEN"; }; f' \
      push -u origin main; then
  cat <<'HINT'

✗ فشل الرفع. أشهر سببين:
  1) التوكن الكلاسيكي يحتاج صلاحيتَي repo و workflow
     (workflow ضرورية لأن المشروع يحتوي .github/workflows/ci.yml)
  2) التوكن دقيق الصلاحيات (fine-grained) يحتاج:
     Contents: Read and write  +  Workflows: Read and write
HINT
  exit 1
fi

echo
echo "✅ تم: $REMOTE_URL"
echo "   Actions: $REMOTE_URL/actions"
