#!/usr/bin/env bash
# ينشئ مستودعًا على GitHub ويرفع المشروع — بدون كتابة أي توكن داخل الملفات.
# الاستخدام:  ./scripts/push-to-github.sh <اسم-المستودع> [public|private]
set -euo pipefail

REPO_NAME="${1:-nazzil}"
VISIBILITY="${2:-public}"

command -v git >/dev/null || { echo "git غير مثبت"; exit 1; }

if ! git rev-parse --git-dir >/dev/null 2>&1; then
  echo "شغّل هذا السكربت من داخل مجلد المشروع (حيث يوجد .git)"; exit 1
fi

if command -v gh >/dev/null 2>&1; then
  if ! gh auth status >/dev/null 2>&1; then
    echo "سجّل الدخول أولًا: gh auth login  (يفتح المتصفح، بدون لصق توكن)"
    exit 1
  fi
  echo "إنشاء المستودع $REPO_NAME ورفع الكود عبر gh…"
  gh repo create "$REPO_NAME" --"$VISIBILITY" --source=. --remote=origin --push
  echo "تم ✅  https://github.com/$(gh api user -q .login)/$REPO_NAME"
  exit 0
fi

cat <<TXT
لم أجد GitHub CLI (gh). أمامك خيارَان:

1) تثبيت gh ثم إعادة تشغيل السكربت:
   macOS:  brew install gh
   Ubuntu: sudo apt install gh
   ثم:     gh auth login

2) إنشاء المستودع يدويًا من المتصفح (github.com/new) باسم: $REPO_NAME
   ثم تنفيذ:
   git remote add origin https://github.com/<اسم-حسابك>/$REPO_NAME.git
   git push -u origin main
   (سيطلب GitHub كلمة مرور — استخدم Personal Access Token كمفتاح، ولا تشاركه مع أحد)
TXT
