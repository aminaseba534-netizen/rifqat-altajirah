import { useEffect, useState } from "react";
import {
  Award,
  Crown,
  Download,
  Loader2,
  Lock,
  MessageCircleHeart,
  Sparkles,
  Target,
} from "lucide-react";
import {
  CURRENCIES,
  formatMoney,
  type CurrencyCode,
  type StudioId,
  type VipCardResult,
  type VipPersuasionResult,
} from "../types";
import { CopyButton } from "./CopyButton";
import { TrialLockBanner } from "./TrialLockBanner";
import { drawCircularLogoOnCanvas } from "../utils/brandHelpers";

interface VipToolsSectionProps {
  studioId: StudioId;
  currency: CurrencyCode;
  unitProfit: number;
  suggestedPrice: number;
  productName: string;
  qualityDetails: string;
  unitLabel: string;
  brandName?: string;
  brandLogo?: string;
  isTrial?: boolean;
  onUpgradeRequest?: () => void;
  onBrandNameChange?: (name: string) => void;
  onNotify: (msg: string) => void;
  onActionComplete?: () => void;
}

const OBJECTION_SITUATIONS = [
  "تقول السعر مرتفع",
  "تطلب خصماً إضافياً",
  "مترددة في الطلب",
  "تسأل عن سبب تميز المنتج",
];

const BRAND_STORAGE_KEY = "rifqat_brand_name";

type VipTab = "persuasion" | "goal" | "card";

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function VipToolsSection({
  studioId,
  currency,
  unitProfit,
  suggestedPrice,
  productName,
  qualityDetails,
  unitLabel,
  brandName: propBrandName,
  brandLogo,
  isTrial = false,
  onUpgradeRequest,
  onBrandNameChange,
  onNotify,
  onActionComplete,
}: VipToolsSectionProps) {
  const currencyMeta = CURRENCIES[currency];
  const [activeTab, setActiveTab] = useState<VipTab>("persuasion");

  // 1. Customer Persuasion State
  const [situation, setSituation] = useState<string>(OBJECTION_SITUATIONS[0]);
  const [persuasionResult, setPersuasionResult] =
    useState<VipPersuasionResult | null>(null);
  const [persuasionLoading, setPersuasionLoading] = useState(false);
  const [persuasionError, setPersuasionError] = useState("");

  // 2. Monthly Goal Calculator State
  const [monthlyGoalInput, setMonthlyGoalInput] = useState<number>(5000);

  // 3. Luxury Product Card State
  const [brandName, setBrandName] = useState<string>(() => {
    if (propBrandName) return propBrandName;
    try {
      return localStorage.getItem(BRAND_STORAGE_KEY) || "دار رِفقة";
    } catch {
      return "دار رِفقة";
    }
  });
  const [cardProductTitle, setCardProductTitle] = useState<string>(productName);
  const [cardResult, setCardResult] = useState<VipCardResult | null>(null);
  const [cardLoading, setCardLoading] = useState(false);
  const [cardError, setCardError] = useState("");

  useEffect(() => {
    setCardProductTitle(productName);
  }, [productName]);

  useEffect(() => {
    if (propBrandName) {
      setBrandName(propBrandName);
    }
  }, [propBrandName]);

  const handleBrandChange = (val: string) => {
    setBrandName(val);
    onBrandNameChange?.(val);
    try {
      localStorage.setItem(BRAND_STORAGE_KEY, val);
    } catch {
      // ignore storage errors
    }
  };

  const [trialLockedNotice, setTrialLockedNotice] = useState(false);

  const handleGeneratePersuasion = async () => {
    if (isTrial) {
      setTrialLockedNotice(true);
      onNotify("التوليد بالذكاء الاصطناعي متاح عند تفعيل النسخة الكاملة");
      return;
    }
    setPersuasionLoading(true);
    setPersuasionError("");
    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "vip_persuasion",
          brandName: brandName.trim(),
          studioType: studioId,
          situation,
          productName,
          qualityDetails,
          suggestedPrice: formatMoney(suggestedPrice, currency),
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error || "تعذر توليد الرد الدبلوماسي.");
      }
      setPersuasionResult(json.data as VipPersuasionResult);
      onActionComplete?.();
    } catch (err) {
      setPersuasionError(
        err instanceof Error
          ? err.message
          : "حدث خطأ غير متوقع أثناء توليد الرد."
      );
    } finally {
      setPersuasionLoading(false);
    }
  };

  const handleGenerateCard = async () => {
    if (isTrial) {
      setTrialLockedNotice(true);
      onNotify("تصميم وحفظ بطاقة التغليف متاح عند تفعيل النسخة الكاملة");
      return;
    }
    setCardLoading(true);
    setCardError("");
    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "vip_card",
          studioType: studioId,
          brandName: brandName.trim() || "دار رِفقة",
          productName: cardProductTitle.trim() || productName,
          productDetails: qualityDetails,
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error || "تعذر إنشاء بطاقة التغليف.");
      }
      setCardResult(json.data as VipCardResult);
      onActionComplete?.();
    } catch (err) {
      setCardError(
        err instanceof Error
          ? err.message
          : "حدث خطأ غير متوقع أثناء إنشاء البطاقة."
      );
    } finally {
      setCardLoading(false);
    }
  };

  const handleDownloadCardPng = async () => {
    if (isTrial) {
      setTrialLockedNotice(true);
      onNotify("حفظ بطاقة التغليف متاح عند تفعيل النسخة الكاملة");
      return;
    }
    if (!cardResult) return;

    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette =
      studioId === "abaya"
        ? {
            bg: "#141414",
            innerBg: "#1B1B1B",
            title: "#FFFFFF",
            sub: "#D8CFC0",
            accent: "#C5A059",
            divider: "rgba(197, 160, 89, 0.35)",
          }
        : studioId === "perfume"
        ? {
            bg: "#FAF9F6",
            innerBg: "#FFFFFF",
            title: "#4A235A",
            sub: "#4A3E52",
            accent: "#C5A059",
            divider: "rgba(109, 76, 150, 0.22)",
          }
        : studioId === "sweets"
        ? {
            bg: "#FDF2F0",
            innerBg: "#FFFFFF",
            title: "#5B2823",
            sub: "#6B423D",
            accent: "#D98880",
            divider: "rgba(217, 136, 128, 0.35)",
          }
        : studioId === "tailoring"
        ? {
            bg: "#EBF5FB",
            innerBg: "#FFFFFF",
            title: "#1B4F72",
            sub: "#3B5E78",
            accent: "#2E86C1",
            divider: "rgba(46, 134, 193, 0.3)",
          }
        : studioId === "handmade"
        ? {
            bg: "#FEF5E7",
            innerBg: "#FFFFFF",
            title: "#5B3A07",
            sub: "#6B5229",
            accent: "#B9770E",
            divider: "rgba(185, 119, 14, 0.32)",
          }
        : {
            bg: "#F4F7F4",
            innerBg: "#FFFFFF",
            title: "#2F4832",
            sub: "#465848",
            accent: "#C5A059",
            divider: "rgba(79, 111, 82, 0.25)",
          };

    // Outer Background
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Inner Card Surface
    ctx.fillStyle = palette.innerBg;
    ctx.fillRect(64, 64, canvas.width - 128, canvas.height - 128);

    // Double Champagne Gold Frame
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(84, 84, canvas.width - 168, canvas.height - 168);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(100, 100, canvas.width - 200, canvas.height - 200);

    ctx.direction = "rtl";
    ctx.textAlign = "center";

    let headerY = 215;
    if (brandLogo) {
      const drawn = await drawCircularLogoOnCanvas(
        ctx,
        brandLogo,
        540,
        195,
        62,
        palette.accent
      );
      if (drawn) {
        headerY = 305;
      }
    }

    // Brand Name
    ctx.fillStyle = palette.accent;
    ctx.font = '700 42px "Cairo", "Tajawal", sans-serif';
    ctx.fillText(brandName.trim() || "دار رِفقة", 540, headerY);

    // Small decorative line
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(450, headerY + 32);
    ctx.lineTo(630, headerY + 32);
    ctx.stroke();

    // Product Name
    ctx.fillStyle = palette.title;
    ctx.font = '800 56px "Cairo", "Tajawal", sans-serif';
    const titleLines = wrapCanvasText(
      ctx,
      cardProductTitle.trim() || productName,
      780
    );
    let y = headerY + 115;
    for (const line of titleLines.slice(0, 2)) {
      ctx.fillText(line, 540, y);
      y += 74;
    }

    // Luxury Quote
    y += 28;
    ctx.fillStyle = palette.accent;
    ctx.font = '600 36px "Tajawal", sans-serif';
    const quoteLines = wrapCanvasText(ctx, `«${cardResult.luxuryPhrase}»`, 760);
    for (const line of quoteLines.slice(0, 3)) {
      ctx.fillText(line, 540, y);
      y += 54;
    }

    // Hairline Divider
    y += 30;
    ctx.strokeStyle = palette.divider;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(200, y);
    ctx.lineTo(880, y);
    ctx.stroke();

    // Care or Notes Title
    y += 70;
    ctx.fillStyle = palette.title;
    ctx.font = '700 34px "Cairo", "Tajawal", sans-serif';
    ctx.fillText(cardResult.careOrNotesTitle, 540, y);

    // Care or Notes Text
    y += 56;
    ctx.fillStyle = palette.sub;
    ctx.font = '400 30px "Tajawal", sans-serif';
    const careLines = wrapCanvasText(ctx, cardResult.careOrNotesText, 760);
    for (const line of careLines.slice(0, 5)) {
      ctx.fillText(line, 540, y);
      y += 48;
    }

    // Footer Thank You Line
    ctx.fillStyle = palette.accent;
    ctx.font = '600 30px "Cairo", "Tajawal", sans-serif';
    ctx.fillText(cardResult.thankYouLine, 540, 1180);

    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = `luxury-card-${studioId}.png`;
    link.click();
    onNotify("تم تحميل بطاقة التغليف الفاخرة بنجاح");
  };

  // Monthly goal math
  const safeGoal = Math.max(0, monthlyGoalInput);
  const validProfit = unitProfit > 0;
  const monthlyUnits = validProfit ? Math.ceil(safeGoal / unitProfit) : 0;
  const weeklyUnits = validProfit ? Math.ceil(monthlyUnits / 4) : 0;
  const monthlyRevenue = monthlyUnits * suggestedPrice;

  const cardThemeClasses =
    studioId === "abaya"
      ? "bg-[#141414] text-white border-[#C5A059]/60"
      : studioId === "perfume"
      ? "bg-[#FAF9F6] text-[#4A235A] border-[#C5A059]/60"
      : studioId === "sweets"
      ? "bg-[#FDF2F0] text-[#5B2823] border-[#D98880]/70"
      : studioId === "tailoring"
      ? "bg-[#EBF5FB] text-[#1B4F72] border-[#2E86C1]/60"
      : studioId === "handmade"
      ? "bg-[#FEF5E7] text-[#5B3A07] border-[#B9770E]/60"
      : "bg-[#F4F7F4] text-[#2F4832] border-[#C5A059]/60";

  return (
    <section
      aria-label="مُساعد التاجرة الذكي"
      className="bg-white rounded-3xl p-6 sm:p-8 shadow-[0_8px_36px_rgba(74,35,90,0.06)] border border-[#C5A059]/30 space-y-6"
    >
      {/* Header + 3 VIP Tool Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#4A235A]/10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#F7F1E3] text-[#C5A059] border border-[#C5A059]/30 flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#C5A059]">
              ميزة حصرية لرائدات الأعمال · VIP Tools
            </p>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#4A235A]">
              مُساعد التاجرة الذكي
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setActiveTab("persuasion")}
            className={`min-h-[42px] px-4 py-2 rounded-2xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "persuasion"
                ? "bg-[#4A235A] text-white"
                : "bg-[#FAF9F6] text-[#4A235A] border border-[#4A235A]/12 hover:bg-[#F3EFE6]"
            }`}
          >
            <MessageCircleHeart className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>مُقنع الزبائن</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("goal")}
            className={`min-h-[42px] px-4 py-2 rounded-2xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "goal"
                ? "bg-[#4A235A] text-white"
                : "bg-[#FAF9F6] text-[#4A235A] border border-[#4A235A]/12 hover:bg-[#F3EFE6]"
            }`}
          >
            <Target className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>حاسبة الهدف الشهري</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("card")}
            className={`min-h-[42px] px-4 py-2 rounded-2xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "card"
                ? "bg-[#4A235A] text-white"
                : "bg-[#FAF9F6] text-[#4A235A] border border-[#4A235A]/12 hover:bg-[#F3EFE6]"
            }`}
          >
            <Award className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>بطاقة التغليف الجاهزة</span>
          </button>
        </div>
      </div>

      {/* TOOL 1: Customer Persuasion (Diplomatic Replies) */}
      {activeTab === "persuasion" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1">
              <h4 className="font-display text-base font-bold text-[#231928]">
                مُقنع الزبائن (الردود الدبلوماسية)
              </h4>
              <p className="text-xs sm:text-sm text-[#5A4C63]">
                اختاري موقف الزبونة ليصيغ لكِ الذكاء الاصطناعي رداً راقياً يحافظ على هامش ربحك بدون تنازلات.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor={`vip-situation-${studioId}`}
                className="block text-xs font-medium text-[#4A3E52]"
              >
                موقف الزبونة الحالي
              </label>
              <select
                id={`vip-situation-${studioId}`}
                value={situation}
                onChange={(e) => setSituation(e.target.value)}
                className="w-full min-h-[46px] px-4 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-sm font-medium text-[#231928] focus:outline-none focus:border-[#C5A059]"
              >
                {OBJECTION_SITUATIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/8 text-xs text-[#5A4C63] space-y-1">
              <p>
                <span className="font-bold text-[#4A235A]">المنتج:</span>{" "}
                {productName}
              </p>
              <p>
                <span className="font-bold text-[#4A235A]">السعر المعروض:</span>{" "}
                <span className="tabular-nums">
                  {formatMoney(suggestedPrice, currency)}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={handleGeneratePersuasion}
              disabled={persuasionLoading}
              className={`w-full min-h-[48px] px-5 py-3 rounded-2xl font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                isTrial
                  ? "bg-[#F7F1E3] hover:bg-[#EFE5CF] text-[#4A235A] border border-[#C5A059]/45"
                  : "bg-[#4A235A] hover:bg-[#381845] disabled:opacity-70 text-white"
              }`}
            >
              {isTrial ? (
                <>
                  <Lock className="w-4 h-4 text-[#C5A059]" />
                  <span>توليد الرد الاحترافي (النسخة الكاملة)</span>
                </>
              ) : persuasionLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#C5A059]" />
                  <span>جارٍ صياغة الرد الدبلوماسي...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#C5A059]" />
                  <span>توليد الرد الاحترافي المقنع</span>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {(isTrial || trialLockedNotice) && isTrial && (
              <TrialLockBanner
                title="مُقنع الزبائن الذكي متاح في النسخة الكاملة"
                description="أنتِ في وضع المعاينة المجانية المحدودة. لتفعيل صياغة الردود الدبلوماسية بالذكاء الاصطناعي، قومي بشراء النسخة الكاملة وتفعيل كودكِ."
                onUpgradeRequest={onUpgradeRequest}
              />
            )}

            {persuasionError && (
              <div
                role="alert"
                className="bg-[#FDF2F4] border border-[#8F2438]/20 text-[#8F2438] text-sm rounded-2xl p-4"
              >
                {persuasionError}
              </div>
            )}

            {persuasionResult ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#F7F1E3] border border-[#C5A059]/30 text-xs sm:text-sm text-[#4A235A]">
                  <span className="font-bold">نقطة الارتكاز في الرد: </span>
                  <span>{persuasionResult.keyValuePoint}</span>
                </div>

                <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#4A235A]">
                      رد جاهز للواتساب
                    </span>
                    <CopyButton
                      text={persuasionResult.diplomaticReply}
                      onCopied={() => onNotify("تم نسخ رد الواتساب بنجاح")}
                      label="نسخ للواتساب"
                    />
                  </div>
                  <p className="text-sm text-[#231928] leading-relaxed">
                    {persuasionResult.diplomaticReply}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#4A235A]">
                      رد سريع لرسائل إنستغرام
                    </span>
                    <CopyButton
                      text={persuasionResult.shortDmReply}
                      onCopied={() => onNotify("تم نسخ رد الإنستغرام بنجاح")}
                      label="نسخ للإنستغرام"
                    />
                  </div>
                  <p className="text-sm text-[#231928] leading-relaxed">
                    {persuasionResult.shortDmReply}
                  </p>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[220px] rounded-2xl bg-[#FAF9F6] border border-dashed border-[#4A235A]/15 p-6 flex flex-col items-center justify-center text-center space-y-2">
                <MessageCircleHeart className="w-8 h-8 text-[#C5A059]" />
                <p className="font-display font-bold text-sm text-[#4A235A]">
                  جاهزة للرد بثقة ولباقة
                </p>
                <p className="text-xs text-[#6B5D73] max-w-sm">
                  اختاري موقف الزبونة واضغطي على زر التوليد للحصول على رد يحمي سعرك ويبرز قيمة عملك.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TOOL 2: Monthly Goal Calculator */}
      {activeTab === "goal" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1">
              <h4 className="font-display text-base font-bold text-[#231928]">
                حاسبة الهدف الشهري (كم {unitLabel} أبيع؟)
              </h4>
              <p className="text-xs sm:text-sm text-[#5A4C63]">
                أدخلي صافي الربح الشهري الذي تطمحين لتحقيقه، وسنحسب لكِ خطة المبيعات المطلوبة فوراً.
              </p>
            </div>

            <div>
              <label
                htmlFor={`monthly-goal-${studioId}`}
                className="block text-xs font-medium text-[#4A3E52] mb-1.5"
              >
                الربح الشهري المستهدف ({currencyMeta.symbol})
              </label>
              <input
                id={`monthly-goal-${studioId}`}
                type="number"
                min="0"
                step="100"
                value={monthlyGoalInput}
                onChange={(e) =>
                  setMonthlyGoalInput(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-[#4A235A] font-display font-bold text-lg tabular-nums focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[2500, 5000, 10000, 15000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setMonthlyGoalInput(preset)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium tabular-nums cursor-pointer transition-colors ${
                    monthlyGoalInput === preset
                      ? "bg-[#4A235A] text-white"
                      : "bg-[#FAF9F6] text-[#4A235A] border border-[#4A235A]/12 hover:bg-[#F3EFE6]"
                  }`}
                >
                  {preset.toLocaleString("en-US")} {currencyMeta.symbol}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            {validProfit ? (
              <div className="rounded-3xl bg-gradient-to-br from-[#4A235A] to-[#633378] text-white p-6 sm:p-8 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white/10 rounded-2xl p-4 border border-white/15">
                    <p className="text-xs text-[#E9D8FD]">المطلوب شهرياً</p>
                    <p className="font-display text-3xl font-extrabold text-[#F5D799] mt-1 tabular-nums">
                      {monthlyUnits.toLocaleString("en-US")} {unitLabel}
                    </p>
                  </div>
                  <div className="bg-white/10 rounded-2xl p-4 border border-white/15">
                    <p className="text-xs text-[#E9D8FD]">المطلوب أسبوعياً</p>
                    <p className="font-display text-3xl font-extrabold text-white mt-1 tabular-nums">
                      {weeklyUnits.toLocaleString("en-US")} {unitLabel}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#E9D8FD] pt-2 border-t border-white/15">
                  <span>
                    صافي ربح الـ{unitLabel} الواحدة:{" "}
                    <strong className="text-white tabular-nums">
                      {formatMoney(unitProfit, currency)}
                    </strong>
                  </span>
                  <span>
                    إجمالي المبيعات الشهرية المتوقع:{" "}
                    <strong className="text-white tabular-nums">
                      {formatMoney(monthlyRevenue, currency)}
                    </strong>
                  </span>
                </div>

                <p className="text-sm text-white/95 leading-relaxed bg-black/15 rounded-2xl p-4">
                  هدفك في متناول يديكِ! ببيع{" "}
                  <strong className="text-[#F5D799] tabular-nums">
                    {weeklyUnits}
                  </strong>{" "}
                  {unitLabel} فقط كل أسبوع، تصلين إلى صافي دخل شهري قدره{" "}
                  <strong className="text-[#F5D799] tabular-nums">
                    {formatMoney(safeGoal, currency)}
                  </strong>{" "}
                  بثبات وبدون ضغط. استمري في إبراز جودة شغلك!
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#FDF2F4] border border-[#8F2438]/15 text-[#8F2438] p-5 text-sm">
                يرجى التأكد من أن هامش الربح في الحاسبة أعلى من صفر لحساب عدد القطع المطلوبة.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TOOL 3: Luxury Product Card */}
      {activeTab === "card" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1">
              <h4 className="font-display text-base font-bold text-[#231928]">
                بطاقة التغليف الجاهزة (Luxury Product Card)
              </h4>
              <p className="text-xs sm:text-sm text-[#5A4C63]">
                صمّمي بطاقة شكر وعناية فاخرة لإرفاقها مع طلبات الزبائن أو تحميلها كصورة جاهزة للطباعة.
              </p>
            </div>

            <div>
              <label
                htmlFor={`vip-brand-${studioId}`}
                className="block text-xs font-medium text-[#4A3E52] mb-1.5"
              >
                اسم المشروع / البراند
              </label>
              <input
                id={`vip-brand-${studioId}`}
                type="text"
                value={brandName}
                onChange={(e) => handleBrandChange(e.target.value)}
                placeholder="مثال: دار لولوة للأزياء"
                className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-sm text-[#231928] focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label
                htmlFor={`vip-product-${studioId}`}
                className="block text-xs font-medium text-[#4A3E52] mb-1.5"
              >
                اسم المنتج على البطاقة
              </label>
              <input
                id={`vip-product-${studioId}`}
                type="text"
                value={cardProductTitle}
                onChange={(e) => setCardProductTitle(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-sm text-[#231928] focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            <button
              type="button"
              onClick={handleGenerateCard}
              disabled={cardLoading}
              className={`w-full min-h-[48px] px-5 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                isTrial
                  ? "bg-[#F7F1E3] hover:bg-[#EFE5CF] text-[#4A235A] border border-[#C5A059]/45"
                  : "bg-[#C5A059] hover:bg-[#B48E46] disabled:opacity-70 text-[#141414]"
              }`}
            >
              {isTrial ? (
                <>
                  <Lock className="w-4 h-4 text-[#C5A059]" />
                  <span>بطاقة التغليف وحفظها (النسخة الكاملة)</span>
                </>
              ) : cardLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جارٍ تصميم بطاقة التغليف...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>توليد بطاقة التغليف الجاهزة</span>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {isTrial && (
              <TrialLockBanner
                title="تصميم وحفظ بطاقة التغليف متاح في النسخة الكاملة"
                description="ميزة توليد بطاقة التغليف الجاهزة بالذكاء الاصطناعي وحفظها كصورة للطباعة مقفلة في التجربة المجانية. اشتري النسخة الكاملة لفتح جميع البطاقات."
                onUpgradeRequest={onUpgradeRequest}
              />
            )}

            {cardError && (
              <div
                role="alert"
                className="bg-[#FDF2F4] border border-[#8F2438]/20 text-[#8F2438] text-sm rounded-2xl p-4"
              >
                {cardError}
              </div>
            )}

            {cardResult ? (
              <div className="space-y-4">
                {/* Visual Luxury Stationery Preview */}
                <div
                  className={`rounded-3xl p-6 sm:p-8 border-2 ${cardThemeClasses} shadow-[0_12px_36px_rgba(20,20,20,0.08)]`}
                >
                  <div className="border border-[#C5A059]/45 rounded-2xl p-6 sm:p-8 text-center space-y-5">
                    <div className="flex flex-col items-center gap-2.5">
                      {brandLogo && (
                        <img
                          src={brandLogo}
                          alt={brandName.trim() || "شعار المتجر"}
                          className="w-16 h-16 rounded-full object-cover border-2 border-[#C5A059]"
                        />
                      )}
                      <p className="font-display text-sm font-bold tracking-wide text-[#C5A059]">
                        {brandName.trim() || "دار رِفقة"}
                      </p>
                    </div>

                    <div className="w-16 h-px bg-[#C5A059]/60 mx-auto" />

                    <h5 className="font-display text-2xl font-extrabold">
                      {cardProductTitle.trim() || productName}
                    </h5>

                    <p className="text-sm sm:text-base font-medium text-[#C5A059] leading-relaxed">
                      «{cardResult.luxuryPhrase}»
                    </p>

                    <div className="pt-4 border-t border-current/12 space-y-1.5">
                      <p className="font-display text-xs font-bold">
                        {cardResult.careOrNotesTitle}
                      </p>
                      <p className="text-xs sm:text-sm opacity-85 leading-relaxed">
                        {cardResult.careOrNotesText}
                      </p>
                    </div>

                    <p className="text-xs font-medium text-[#C5A059] pt-2">
                      {cardResult.thankYouLine}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3">
                  <CopyButton
                    text={`${brandName}\n${cardProductTitle}\n«${cardResult.luxuryPhrase}»\n\n${cardResult.careOrNotesTitle}:\n${cardResult.careOrNotesText}\n\n${cardResult.thankYouLine}`}
                    onCopied={() => onNotify("تم نسخ نص بطاقة التغليف")}
                    label="نسخ نص البطاقة"
                  />
                  <button
                    type="button"
                    onClick={handleDownloadCardPng}
                    className={`inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isTrial
                        ? "bg-[#F7F1E3] text-[#4A235A] border border-[#C5A059]/45"
                        : "bg-[#4A235A] hover:bg-[#381845] text-white"
                    }`}
                  >
                    {isTrial ? (
                      <Lock className="w-3.5 h-3.5 text-[#C5A059]" />
                    ) : (
                      <Download className="w-3.5 h-3.5 text-[#C5A059]" />
                    )}
                    <span>
                      {isTrial
                        ? "حفظ البطاقة (متاح في النسخة الكاملة)"
                        : "تحميل البطاقة كصورة (PNG)"}
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[240px] rounded-2xl bg-[#FAF9F6] border border-dashed border-[#4A235A]/15 p-6 flex flex-col items-center justify-center text-center space-y-2">
                <Award className="w-8 h-8 text-[#C5A059]" />
                <p className="font-display font-bold text-sm text-[#4A235A]">
                  بطاقة تغليف تليق بهوية مشروعك
                </p>
                <p className="text-xs text-[#6B5D73] max-w-sm">
                  أدخلي اسم مشروعك واضغطي على توليد البطاقة لإنشاء بطاقة فاخرة جاهزة للطباعة أو التحميل كصورة.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
