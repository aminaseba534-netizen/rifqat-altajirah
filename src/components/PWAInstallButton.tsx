import { useState } from "react";
import { Download, PlusSquare, Share, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";

interface PWAInstallButtonProps {
  compact?: boolean;
  onInstalledToast?: (msg: string) => void;
}

export function PWAInstallButton({
  compact = true,
  onInstalledToast,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    const accepted = await install();
    if (accepted) {
      onInstalledToast?.("تم تثبيت تطبيق رِفقة التاجرة على جهازكِ ✨");
    }
  };

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={handleInstallClick}
        className="px-2.5 sm:px-3.5 py-2 min-h-[40px] rounded-xl text-[11px] sm:text-xs font-semibold text-white bg-[#4A235A] hover:bg-[#381845] border border-[#C5A059]/45 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer shadow-[0_4px_12px_rgba(74,35,90,0.18)]"
      >
        <Download className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
        <span className={compact ? "hidden sm:inline" : ""}>تثبيت التطبيق</span>
        {compact && <span className="sm:hidden">تثبيت</span>}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="px-2.5 sm:px-3.5 py-2 min-h-[40px] rounded-xl text-[11px] sm:text-xs font-semibold text-white bg-[#4A235A] hover:bg-[#381845] border border-[#C5A059]/45 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer shadow-[0_4px_12px_rgba(74,35,90,0.18)]"
        >
          <Smartphone className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
          <span className={compact ? "hidden sm:inline" : ""}>تثبيت التطبيق</span>
          {compact && <span className="sm:hidden">تثبيت</span>}
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="تثبيت التطبيق على آيفون"
            className="fixed inset-0 z-50 bg-[#231928]/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="bg-[#FAF9F6] rounded-3xl max-w-sm w-full p-6 shadow-[0_24px_60px_rgba(35,25,40,0.28)] border border-[#C5A059]/40 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/pwa-192x192.png"
                    alt="رِفقة التاجرة"
                    className="w-10 h-10 rounded-xl border border-[#C5A059]"
                  />
                  <div>
                    <p className="text-[11px] font-medium text-[#C5A059]">
                      تطبيق الشاشة الرئيسية
                    </p>
                    <h3 className="font-display text-base font-extrabold text-[#4A235A]">
                      تثبيت رِفقة التاجرة على آيفون
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="min-h-[36px] min-w-[36px] rounded-xl bg-white border border-[#4A235A]/12 text-[#4A235A] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ol className="space-y-3 text-xs sm:text-sm text-[#352C3B] leading-relaxed">
                <li className="flex items-start gap-2.5 bg-white p-3 rounded-2xl border border-[#4A235A]/10">
                  <Share className="w-4 h-4 text-[#4A235A] shrink-0 mt-0.5" />
                  <span>
                    1. اضغطي على زر <strong>المشاركة (Share)</strong> في شريط متصفح Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 bg-white p-3 rounded-2xl border border-[#4A235A]/10">
                  <PlusSquare className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                  <span>
                    2. مرّري للأسفل واختاري{" "}
                    <strong>إضافة إلى الصفحة الرئيسية (Add to Home Screen)</strong>.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-2xl bg-[#4A235A] hover:bg-[#381845] text-white text-xs font-bold cursor-pointer"
              >
                فهمت، شكراً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
