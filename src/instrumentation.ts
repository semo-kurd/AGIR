/**
 * يُشغَّل عند بدء الخادم: يتحقق من سلامة ملفات المشروع قبل استقبال أي طلب.
 * في نسخة التطوير `verifyOrExit` لا تفعل شيئًا؛ في النسخة المنشورة تُوقف الخادم
 * إذا عُدّل أي ملف محمي.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { verifyOrExit } = await import("@/core/integrity");

  verifyOrExit();
}
