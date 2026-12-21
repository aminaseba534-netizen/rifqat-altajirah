import { useState } from "react";
import { BookmarkCheck, FlaskConical, Loader2, Lock, Sparkles, Droplets } from "lucide-react";
import {
  CURRENCIES,
  formatMoney,
  type AiPerfumeResult,
  type CurrencyCode,
} from "../types";
import { CopyButton } from "./CopyButton";
import { GeniusLabSection } from "./GeniusLabSection";
import { TrialLockBanner } from "./TrialLockBanner";
import { VipToolsSection } from "./VipToolsSection";

interface PerfumeStudioProps {
  currency: CurrencyCode;
  brandName?: string;
  brandLogo?: string;
  isTrial?: boolean;
  onUpgradeRequest?: () => void;
  onBrandNameChange?: (name: string) => void;
  onNotify: (msg: string) => void;
  onActionComplete?: () => void;
  onSavePricing?: (productLabel: string) => void;
}

export function PerfumeStudio({
  currency,
  brandName,
  brandLogo,
  isTrial = false,
  onUpgradeRequest,
  onBrandNameChange,
  onNotify,
  onActionComplete,
  onSavePricing,
}: PerfumeStudioProps) {
  const currencyMeta = CURRENCIES[currency];

  const [productMode, setProductMode] = useState<"perfume" | "bakhoor">("perfume");
  const [fragranceName, setFragranceName] = useState("سُكون العود واللافندر");
  const [dominantNotes, setDominantNotes] = useState(
    "برغموت، لافندر فرنسي، ورد طائفي، عود كمبودي وفانيليا"
  );
  const [vibe, setVibe] = useState("فخامة هادئة دافئة تناسب المساء والشتاء");

  // Volume (ml for perfume, g for bakhoor)
  const [bottleSize, setBottleSize] = useState<number>(50);
  const [batchCount, setBatchCount] = useState<number>(1);
  const [oilPercent, setOilPercent] = useState<number>(25);
  const [fixativePercent, setFixativePercent] = useState<number>(5);

  // Material prices per unit (per ml or g)
  const [oilPricePerUnit, setOilPricePerUnit] = useState<number>(2.4);
  const [carrierPricePerUnit, setCarrierPricePerUnit] = useState<number>(0.18);
  const [fixativePricePerUnit, setFixativePricePerUnit] = useState<number>(0.65);
  const [bottleAndBoxCost, setBottleAndBoxCost] = useState<number>(22);
  const [profitMarginPercent, setProfitMarginPercent] = useState<number>(60);

  const [aiResult, setAiResult] = useState<AiPerfumeResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const safeSize = Math.max(5, bottleSize);
  const safeBatch = Math.max(1, Math.round(batchCount));
  const safeOilPct = Math.max(1, Math.min(85, oilPercent));
  const maxFixPct = Math.max(0, 95 - safeOilPct);
  const safeFixPct = Math.max(0, Math.min(maxFixPct, fixativePercent));
  const carrierPct = Math.max(0, 100 - safeOilPct - safeFixPct);

  // Specific gravities for accurate ml <-> g conversions
  // Perfume oil ~0.92 g/ml, Perfumer's alcohol ~0.81 g/ml, Fixative ~1.05 g/ml
  // Bakhoor: Oud powder ~0.55 g/ml bulk or direct g, oil ~0.92 g/ml, fixative/honey/gum ~1.15 g/ml
  const oilMl = productMode === "perfume" ? (safeSize * safeOilPct) / 100 : ((safeSize * safeOilPct) / 100) / 0.92;
  const oilGrams = productMode === "perfume" ? oilMl * 0.92 : (safeSize * safeOilPct) / 100;

  const fixMl = productMode === "perfume" ? (safeSize * safeFixPct) / 100 : ((safeSize * safeFixPct) / 100) / 1.15;
  const fixGrams = productMode === "perfume" ? fixMl * 1.05 : (safeSize * safeFixPct) / 100;

  const carrierMl = productMode === "perfume" ? (safeSize * carrierPct) / 100 : ((safeSize * carrierPct) / 100) / 0.65;
  const carrierGrams = productMode === "perfume" ? carrierMl * 0.81 : (safeSize * carrierPct) / 100;

  const totalMl = oilMl + carrierMl + fixMl;
  const totalGrams = oilGrams + carrierGrams + fixGrams;

  const unitCostFormula =
    (productMode === "perfume" ? oilMl : oilGrams) * Math.max(0, oilPricePerUnit) +
    (productMode === "perfume" ? carrierMl : carrierGrams) * Math.max(0, carrierPricePerUnit) +
    (productMode === "perfume" ? fixMl : fixGrams) * Math.max(0, fixativePricePerUnit);

  const totalUnitCost = unitCostFormula + Math.max(0, bottleAndBoxCost);
  const safeMargin = Math.max(0, profitMarginPercent);
  const unitProfit = totalUnitCost * (safeMargin / 100);
  const suggestedPrice = totalUnitCost + unitProfit;

  const concentrationLabel =
    productMode === "bakhoor"
      ? "بخور ومعمول فاخر"
      : safeOilPct >= 22
      ? "اكستريت / بارفان مركز"
      : safeOilPct >= 15
      ? "أو دو بارفان"
      : "أو دو تواليت / معطر جسم";

  const [trialNoticeVisible, setTrialNoticeVisible] = useState(false);

  const handleGenerateStory = async () => {
    if (isTrial) {
      setTrialNoticeVisible(true);
      onNotify("التوليد بالذكاء الاصطناعي متاح عند تفعيل النسخة الكاملة");
      return;
    }
    setAiLoading(true);
    setAiError("");
    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "perfume",
          brandName: brandName?.trim(),
          fragranceName,
          dominantNotes,
          concentrationLabel,
          productType: productMode === "perfume" ? "عطر زجاجي فاخر" : "بخور ومعمول ملكي",
          vibe,
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error || "تعذر توليد القصة العطرية.");
      }
      setAiResult(json.data as AiPerfumeResult);
      onActionComplete?.();
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "حدث خطأ غير متوقع أثناء الاتصال بخدمة الذكاء الاصطناعي."
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Formula Form Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-[0_6px_28px_rgba(109,76,150,0.07)] border border-[#6D4C96]/15 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#6D4C96]/10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#EFEAF6] text-[#4A235A] flex items-center justify-center shrink-0">
                <FlaskConical className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#4A235A]">
                  مختبر التركيبات والمقادير
                </h2>
                <p className="text-xs sm:text-sm text-[#6B5D73]">
                  نسب دقيقة بالملليلتر والغرام · {concentrationLabel}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#EFEAF6] rounded-2xl">
              <button
                type="button"
                onClick={() => setProductMode("perfume")}
                className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                  productMode === "perfume"
                    ? "bg-[#4A235A] text-white"
                    : "text-[#4A235A] hover:bg-white/60"
                }`}
              >
                عطر وبخاخ
              </button>
              <button
                type="button"
                onClick={() => setProductMode("bakhoor")}
                className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                  productMode === "bakhoor"
                    ? "bg-[#4A235A] text-white"
                    : "text-[#4A235A] hover:bg-white/60"
                }`}
              >
                بخور ومعمول
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                {productMode === "perfume"
                  ? "حجم العبوة (مل)"
                  : "وزن العبوة الصافي (غم)"}
              </label>
              <input
                type="number"
                min="5"
                step="5"
                value={bottleSize}
                onChange={(e) => setBottleSize(parseFloat(e.target.value) || 0)}
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#6D4C96]/20 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#6D4C96]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                عدد العبوات في الخلطة
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={batchCount}
                onChange={(e) => setBatchCount(parseInt(e.target.value, 10) || 1)}
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#6D4C96]/20 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#6D4C96]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label className="font-medium text-[#4A3E52]">
                  نسبة الزيت العطري
                </label>
                <span className="font-bold text-[#4A235A] tabular-nums">
                  {safeOilPct}%
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="70"
                step="1"
                value={safeOilPct}
                onChange={(e) => setOilPercent(Number(e.target.value))}
                className="w-full accent-[#6D4C96] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label className="font-medium text-[#4A3E52]">
                  نسبة المثبت
                </label>
                <span className="font-bold text-[#4A235A] tabular-nums">
                  {safeFixPct}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max={Math.min(30, maxFixPct)}
                step="1"
                value={safeFixPct}
                onChange={(e) => setFixativePercent(Number(e.target.value))}
                className="w-full accent-[#6D4C96] cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                سعر الزيت ({currencyMeta.symbol} /{" "}
                {productMode === "perfume" ? "مل" : "غم"})
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={oilPricePerUnit}
                onChange={(e) =>
                  setOilPricePerUnit(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#6D4C96]/20 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#6D4C96]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                سعر {productMode === "perfume" ? "الكحول العطري" : "دقة العود"} (
                {currencyMeta.symbol} / {productMode === "perfume" ? "مل" : "غم"})
              </label>
              <input
                type="number"
                min="0"
                step="0.05"
                value={carrierPricePerUnit}
                onChange={(e) =>
                  setCarrierPricePerUnit(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#6D4C96]/20 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#6D4C96]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                سعر المثبت ({currencyMeta.symbol} /{" "}
                {productMode === "perfume" ? "مل" : "غم"})
              </label>
              <input
                type="number"
                min="0"
                step="0.05"
                value={fixativePricePerUnit}
                onChange={(e) =>
                  setFixativePricePerUnit(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#6D4C96]/20 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#6D4C96]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                الزجاجة والتغليف ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={bottleAndBoxCost}
                onChange={(e) =>
                  setBottleAndBoxCost(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#6D4C96]/20 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#6D4C96]"
              />
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
              <span className="font-medium text-[#4A235A]">
                هامش الربح المستهدف
              </span>
              <span className="font-display font-bold text-[#6D4C96] tabular-nums">
                {safeMargin}%
              </span>
            </div>
            <input
              type="range"
              min="15"
              max="200"
              step="5"
              value={safeMargin}
              onChange={(e) => setProfitMarginPercent(Number(e.target.value))}
              className="w-full accent-[#4A235A] cursor-pointer"
            />
          </div>

          <div className="pt-5 border-t border-[#6D4C96]/10 space-y-4">
            <h3 className="font-display text-base font-bold text-[#4A235A]">
              بيانات القصة العطرية
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  اسم العطر أو الخلطة
                </label>
                <input
                  type="text"
                  value={fragranceName}
                  onChange={(e) => setFragranceName(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#6D4C96]/20 text-sm text-[#231928] focus:outline-none focus:border-[#6D4C96]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  الطابع والشخصية
                </label>
                <input
                  type="text"
                  value={vibe}
                  onChange={(e) => setVibe(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#6D4C96]/20 text-sm text-[#231928] focus:outline-none focus:border-[#6D4C96]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  النوتات والمكونات المستخدمة
                </label>
                <input
                  type="text"
                  value={dominantNotes}
                  onChange={(e) => setDominantNotes(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#6D4C96]/20 text-sm text-[#231928] focus:outline-none focus:border-[#6D4C96]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Instant Lab Summary Card — Lavender & Plum Signature */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-gradient-to-br from-[#4A235A] to-[#6D4C96] text-white rounded-3xl p-6 sm:p-8 shadow-[0_12px_40px_rgba(74,35,90,0.2)] space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <p className="text-xs text-[#E9D8FD] font-medium">
                  تركيب العبوة ({safeSize} {productMode === "perfume" ? "مل" : "غم"}) ·{" "}
                  {concentrationLabel}
                </p>
                <h3 className="font-display text-lg font-bold text-white mt-0.5">
                  ميزان التركيبة والتسعير
                </h3>
              </div>
              <Droplets className="w-5 h-5 text-[#C5A059] shrink-0" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/12 rounded-2xl p-4 border border-white/15">
                <p className="text-xs text-[#E9D8FD]">سعر البيع المقترح</p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1 tabular-nums">
                  {formatMoney(suggestedPrice, currency)}
                </p>
              </div>
              <div className="bg-white/12 rounded-2xl p-4 border border-white/15">
                <p className="text-xs text-[#E9D8FD]">صافي الربح للعبوة</p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#F5D799] mt-1 tabular-nums">
                  {formatMoney(unitProfit, currency)}
                </p>
              </div>
            </div>

            {/* Exact ml & g table */}
            <div className="bg-black/18 rounded-2xl p-4 space-y-2.5 text-xs sm:text-sm">
              <div className="grid grid-cols-4 text-[11px] text-[#E9D8FD]/80 pb-2 border-b border-white/10">
                <span>المكون</span>
                <span className="text-center">النسبة</span>
                <span className="text-center">ملليلتر (مل)</span>
                <span className="text-left">غرام (غم)</span>
              </div>

              <div className="grid grid-cols-4 items-center">
                <span className="font-medium">الزيت العطري</span>
                <span className="text-center tabular-nums text-[#F5D799]">
                  {safeOilPct}%
                </span>
                <span className="text-center tabular-nums">
                  {oilMl.toFixed(1)} مل
                </span>
                <span className="text-left tabular-nums">
                  {oilGrams.toFixed(1)} غم
                </span>
              </div>

              <div className="grid grid-cols-4 items-center">
                <span className="font-medium">
                  {productMode === "perfume" ? "الكحول العطري" : "دقة العود"}
                </span>
                <span className="text-center tabular-nums text-[#F5D799]">
                  {carrierPct}%
                </span>
                <span className="text-center tabular-nums">
                  {carrierMl.toFixed(1)} مل
                </span>
                <span className="text-left tabular-nums">
                  {carrierGrams.toFixed(1)} غم
                </span>
              </div>

              <div className="grid grid-cols-4 items-center">
                <span className="font-medium">المثبت</span>
                <span className="text-center tabular-nums text-[#F5D799]">
                  {safeFixPct}%
                </span>
                <span className="text-center tabular-nums">
                  {fixMl.toFixed(1)} مل
                </span>
                <span className="text-left tabular-nums">
                  {fixGrams.toFixed(1)} غم
                </span>
              </div>

              <div className="grid grid-cols-4 items-center pt-2 border-t border-white/10 font-bold text-xs">
                <span>إجمالي العبوة</span>
                <span className="text-center tabular-nums">100%</span>
                <span className="text-center tabular-nums">
                  {totalMl.toFixed(1)} مل
                </span>
                <span className="text-left tabular-nums">
                  {totalGrams.toFixed(1)} غم
                </span>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#E9D8FD]">
                <span>التكلفة الإجمالية للعبوة</span>
                <span className="font-bold text-white tabular-nums">
                  {formatMoney(totalUnitCost, currency)}
                </span>
              </div>
              {safeBatch > 1 && (
                <div className="flex items-center justify-between text-xs text-[#E9D8FD]">
                  <span>
                    إجمالي صافي ربح الدفعة ({safeBatch} عبوة ·{" "}
                    {(totalMl * safeBatch).toFixed(0)} مل)
                  </span>
                  <span className="font-bold text-[#F5D799] tabular-nums">
                    {formatMoney(unitProfit * safeBatch, currency)}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleGenerateStory}
                disabled={aiLoading}
                className={`w-full min-h-[48px] px-5 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isTrial
                    ? "bg-white/15 hover:bg-white/22 text-[#F5D799] border border-[#C5A059]/50"
                    : "bg-[#C5A059] hover:bg-[#B48E46] disabled:opacity-70 text-[#231928]"
                }`}
              >
                {isTrial ? (
                  <>
                    <Lock className="w-4 h-4 text-[#F5D799]" />
                    <span>توليد القصة العطرية (النسخة الكاملة)</span>
                  </>
                ) : aiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جارٍ نسج القصة العطرية...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>توليد القصة العطرية وعبارة الزجاجة</span>
                  </>
                )}
              </button>

              {onSavePricing && (
                <button
                  type="button"
                  onClick={() => {
                    if (isTrial) {
                      setTrialNoticeVisible(true);
                      onNotify("حفظ التسعيرة والبطاقات متاح عند تفعيل النسخة الكاملة");
                      return;
                    }
                    onSavePricing(
                      `${fragranceName} · ${formatMoney(suggestedPrice, currency)}`
                    );
                  }}
                  className="w-full min-h-[44px] px-5 py-2.5 rounded-2xl bg-white/12 hover:bg-white/20 text-white border border-white/18 font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {isTrial ? (
                    <Lock className="w-4 h-4 text-[#F5D799]" />
                  ) : (
                    <BookmarkCheck className="w-4 h-4 text-[#F5D799]" />
                  )}
                  <span>
                    {isTrial
                      ? "حفظ التسعيرة والبطاقة (النسخة الكاملة)"
                      : "حفظ التسعيرة وإصدار بطاقة إنجازي ✨"}
                  </span>
                </button>
              )}

              {isTrial && trialNoticeVisible && (
                <TrialLockBanner
                  variant="dark"
                  onUpgradeRequest={onUpgradeRequest}
                />
              )}
            </div>
          </div>

          {isTrial && !trialNoticeVisible && (
            <TrialLockBanner onUpgradeRequest={onUpgradeRequest} />
          )}

          {aiError && (
            <div
              role="alert"
              className="bg-[#FDF2F4] border border-[#8F2438]/20 text-[#8F2438] text-sm rounded-3xl p-4"
            >
              {aiError}
            </div>
          )}

          {aiResult && (
            <div className="bg-white rounded-3xl p-6 shadow-[0_6px_28px_rgba(109,76,150,0.08)] border border-[#6D4C96]/20 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#C5A059]" />
                  <h4 className="font-display font-bold text-base text-[#4A235A]">
                    بطاقة القصة والزجاجة
                  </h4>
                </div>
                <CopyButton
                  text={`الافتتاحية: ${aiResult.topNotes}\nالقلب: ${aiResult.heartNotes}\nالقاعدة: ${aiResult.baseNotes}\n\n${aiResult.story}\n\nعبارة الزجاجة: ${aiResult.bottleQuote}`}
                  onCopied={() => onNotify("تم نسخ القصة العطرية كاملة")}
                  label="نسخ الكل"
                />
              </div>

              {/* Bottle Quote Plaque */}
              <div className="p-4 rounded-2xl bg-[#EFEAF6] border border-[#6D4C96]/15 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-medium text-[#6D4C96] block">
                    عبارة للطباعة على الزجاجة
                  </span>
                  <p className="font-display font-bold text-base text-[#4A235A] mt-0.5">
                    «{aiResult.bottleQuote}»
                  </p>
                </div>
                <CopyButton
                  text={aiResult.bottleQuote}
                  onCopied={() => onNotify("تم نسخ عبارة الزجاجة")}
                />
              </div>

              {/* Fragrance Pyramid */}
              <div className="grid grid-cols-1 gap-2.5 text-sm">
                <div className="p-3.5 rounded-2xl bg-[#FAF9F6] flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-[#4A235A]">
                      الافتتاحية
                    </span>
                    <p className="text-[#352C3B] mt-0.5">{aiResult.topNotes}</p>
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#FAF9F6] flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-[#4A235A]">
                      قلب العطر
                    </span>
                    <p className="text-[#352C3B] mt-0.5">{aiResult.heartNotes}</p>
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#FAF9F6] flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-[#4A235A]">
                      القاعدة العطرية
                    </span>
                    <p className="text-[#352C3B] mt-0.5">{aiResult.baseNotes}</p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#6D4C96]">
                    القصة العطرية
                  </span>
                  <CopyButton
                    text={aiResult.story}
                    onCopied={() => onNotify("تم نسخ القصة العطرية")}
                  />
                </div>
                <p className="text-sm text-[#352C3B] leading-relaxed">
                  {aiResult.story}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {suggestedPrice > 0 && (
        <VipToolsSection
          studioId="perfume"
          currency={currency}
          unitProfit={unitProfit}
          suggestedPrice={suggestedPrice}
          productName={fragranceName}
          qualityDetails={`${concentrationLabel} (${safeSize} ${productMode === "perfume" ? "مل" : "غم"}) · ${dominantNotes}`}
          unitLabel="عبوة"
          brandName={brandName}
          brandLogo={brandLogo}
          isTrial={isTrial}
          onUpgradeRequest={onUpgradeRequest}
          onBrandNameChange={onBrandNameChange}
          onNotify={onNotify}
          onActionComplete={onActionComplete}
        />
      )}

      <GeniusLabSection
        currency={currency}
        defaultSpecialty="perfume"
        allowSpecialtySwitch={false}
        allowedSpecialties={["perfume"]}
        initialProductName={fragranceName}
        initialProductDetails={`${concentrationLabel} (${safeSize} ${productMode === "perfume" ? "مل" : "غم"}) · ${dominantNotes}`}
        initialBaseCost={totalUnitCost}
        initialBasePrice={suggestedPrice}
        isTrial={isTrial}
        onUpgradeRequest={onUpgradeRequest}
        onNotify={onNotify}
        onActionComplete={onActionComplete}
      />
    </div>
  );
}
