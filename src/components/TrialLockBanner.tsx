import { Crown, Lock } from "lucide-react";

interface TrialLockBannerProps {
  title?: string;
  description?: string;
  onUpgradeRequest?: () => void;
  variant?: "light" | "dark";
}

export function TrialLockBanner({
  title = "ميزة مخصصة للنسخة الكاملة",
  description = "أنتِ تتصفحين الآن المعاينة المجانية المحدودة. لتفعيل التوليد بالذكاء الاصطناعي وحفظ بطاقات التغليف الفاخرة، قومي بشراء النسخة الكاملة وتفعيل كودكِ الخاص.",
  onUpgradeRequest,
  variant = "light",
}: TrialLockBannerProps) {
  const isDark = variant === "dark";

  return (
    <div
      role="status"
      className={`rounded-2xl p-4 sm:p-5 border space-y-3 ${
        isDark
          ? "bg-white/10 border-[#C5A059]/45 text-white"
          : "bg-gradient-to-br from-[#FAF9F6] to-[#F7F1E3] border-[#C5A059]/45 text-[#231928]"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            isDark
              ? "bg-[#C5A059]/20 text-[#F5D799]"
              : "bg-[#4A235A] text-[#C5A059]"
          }`}
        >
          <Lock className="w-4 h-4" />
        </div>
        <div className="space-y-1 flex-1">
          <p
            className={`font-display text-sm font-bold ${
              isDark ? "text-[#F5D799]" : "text-[#4A235A]"
            }`}
          >
            {title}
          </p>
          <p
            className={`text-xs leading-relaxed ${
              isDark ? "text-white/85" : "text-[#5A4C63]"
            }`}
          >
            {description}
          </p>
        </div>
      </div>

      {onUpgradeRequest && (
        <button
          type="button"
          onClick={onUpgradeRequest}
          className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#4A235A] hover:bg-[#381845] text-white border border-[#C5A059]/40 text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Crown className="w-3.5 h-3.5 text-[#C5A059]" />
          <span>شراء النسخة الكاملة وإدخال كود التفعيل</span>
        </button>
      )}
    </div>
  );
}
