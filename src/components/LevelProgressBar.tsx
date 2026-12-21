import { Award } from "lucide-react";

interface LevelProgressBarProps {
  actionsCount: number;
}

interface LevelInfo {
  title: string;
  nextTitle?: string;
  min: number;
  max: number;
}

function getLevelInfo(count: number): LevelInfo {
  if (count >= 8) {
    return {
      title: "سيدة أعمال VIP 💎",
      min: 8,
      max: 8,
    };
  }
  if (count >= 3) {
    return {
      title: "تاجرة محترفة 👑",
      nextTitle: "سيدة أعمال VIP 💎",
      min: 3,
      max: 8,
    };
  }
  return {
    title: "مُبدعة ناشئة ✨",
    nextTitle: "تاجرة محترفة 👑",
    min: 0,
    max: 3,
  };
}

export function LevelProgressBar({ actionsCount }: LevelProgressBarProps) {
  const info = getLevelInfo(actionsCount);
  const isMax = actionsCount >= 8;

  const progressPercent = isMax
    ? 100
    : Math.min(
        100,
        Math.max(12, Math.round(((actionsCount - info.min) / (info.max - info.min)) * 100))
      );

  const remaining = Math.max(0, info.max - actionsCount);

  return (
    <div className="bg-white rounded-3xl px-5 py-4 shadow-[0_4px_20px_rgba(74,35,90,0.05)] border border-[#4A235A]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-[#F7F1E3] text-[#C5A059] border border-[#C5A059]/30 flex items-center justify-center shrink-0">
          <Award className="w-5 h-5" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#6B5D73]">مستوى رائدة الأعمال</span>
            <span aria-hidden="true" className="text-[#C5A059]">·</span>
            <span className="font-display text-sm sm:text-base font-bold text-[#4A235A]">
              {info.title}
            </span>
          </div>
          <p className="text-xs text-[#6B5D73] mt-0.5 tabular-nums">
            {isMax
              ? `أنجزتِ ${actionsCount} عمليات بنجاح · وصلتِ لقمة التميز`
              : `أنجزتِ ${actionsCount} عمليات · باقي ${remaining} للوصول إلى ${info.nextTitle}`}
          </p>
        </div>
      </div>

      <div className="sm:w-64 w-full space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-[#6B5D73] tabular-nums">
          <span>تقدم المستوى</span>
          <span className="font-bold text-[#4A235A]">{progressPercent}%</span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2.5 w-full rounded-full bg-[#EFEAF6] overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-gradient-to-l from-[#4A235A] to-[#C5A059] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
