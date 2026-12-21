import { useState } from "react";
import {
  BookmarkCheck,
  Loader2,
  Lock,
  Ruler,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  CURRENCIES,
  formatMoney,
  type AiTailoringResult,
  type CurrencyCode,
} from "../types";
import { CopyButton } from "./CopyButton";
import { GeniusLabSection } from "./GeniusLabSection";
import { TrialLockBanner } from "./TrialLockBanner";
import { VipToolsSection } from "./VipToolsSection";

interface TailoringStudioProps {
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

export function TailoringStudio({
  currency,
  brandName,
  brandLogo,
  isTrial = false,
  onUpgradeRequest,
  onBrandNameChange,
  onNotify,
  onActionComplete,
  onSavePricing,
}: TailoringStudioProps) {
  const currencyMeta = CURRENCIES[currency];

  const [garmentType, setGarmentType] = useState("فستان مناسبات بقصة خصر محددة");
  const [fabricDetails, setFabricDetails] = useState(
    "كريب تفتة حريري مع بطانة ناعمة"
  );
  const [craftDetails, setCraftDetails] = useState(
    "تشطيب يدوي خفي، أزرار مغلفة وسحاب مخفي"
  );
  const [deliveryDays, setDeliveryDays] = useState<number>(7);

  const [fabricCost, setFabricCost] = useState<number>(160);
  const [suppliesCost, setSuppliesCost] = useState<number>(35);
  const [laborMode, setLaborMode] = useState<"fixed" | "hourly">("hourly");
  const [laborFixedFee, setLaborFixedFee] = useState<number>(180);
  const [workHours, setWorkHours] = useState<number>(6);
  const [hourlyRate, setHourlyRate] = useState<number>(35);
  const [profitMarginPercent, setProfitMarginPercent] = useState<number>(40);

  const [aiResult, setAiResult] = useState<AiTailoringResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [trialNoticeVisible, setTrialNoticeVisible] = useState(false);

  const safeFabric = Math.max(0, fabricCost);
  const safeSupplies = Math.max(0, suppliesCost);
  const computedLabor =
    laborMode === "fixed"
      ? Math.max(0, laborFixedFee)
      : Math.max(0, workHours) * Math.max(0, hourlyRate);
  const safeMargin = Math.max(0, profitMarginPercent);

  const totalCost = safeFabric + safeSupplies + computedLabor;
  const netProfit = totalCost * (safeMargin / 100);
  const suggestedSellingPrice = totalCost + netProfit;

  const handleGenerateOffer = async () => {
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
          mode: "tailoring",
          brandName: brandName?.trim(),
          garmentType,
          fabricDetails,
          craftDetails,
          deliveryDays: Math.max(1, Math.round(deliveryDays)),
          suggestedPrice: formatMoney(suggestedSellingPrice, currency),
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error || "تعذر صياغة عرض التفصيل.");
      }
      setAiResult(json.data as AiTailoringResult);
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
        {/* Tailoring Calculator Form Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-[0_6px_28px_rgba(46,134,193,0.08)] border border-[#2E86C1]/20 space-y-6">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#2E86C1]/15">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#EBF5FB] text-[#2E86C1] border border-[#2E86C1]/25 flex items-center justify-center shrink-0">
                <Ruler className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#1B4F72]">
                  حاسبة التفصيل الشاملة
                </h2>
                <p className="text-xs sm:text-sm text-[#6B5D73]">
                  احسبي القماش ومستلزمات الخياطة وأجرة يدكِ بالساعات أو بالموديل بدقة
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                تكلفة القماش ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={fabricCost}
                onChange={(e) => setFabricCost(parseFloat(e.target.value) || 0)}
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#2E86C1]/25 text-[#1B4F72] font-medium tabular-nums focus:outline-none focus:border-[#2E86C1]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                مستلزمات الخياطة (خيوط، أزرار، سحاب) ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={suppliesCost}
                onChange={(e) =>
                  setSuppliesCost(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#2E86C1]/25 text-[#1B4F72] font-medium tabular-nums focus:outline-none focus:border-[#2E86C1]"
              />
            </div>
          </div>

          {/* Labor calculation mode */}
          <div className="p-4 rounded-2xl bg-[#F4F8FB] border border-[#2E86C1]/15 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#1B4F72]">
                طريقة احتساب أجرة اليد / التشغيل
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLaborMode("hourly")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                    laborMode === "hourly"
                      ? "bg-[#2E86C1] text-white"
                      : "bg-white text-[#1B4F72] border border-[#2E86C1]/20"
                  }`}
                >
                  حسب الساعات
                </button>
                <button
                  type="button"
                  onClick={() => setLaborMode("fixed")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                    laborMode === "fixed"
                      ? "bg-[#2E86C1] text-white"
                      : "bg-white text-[#1B4F72] border border-[#2E86C1]/20"
                  }`}
                >
                  مبلغ مقطوع
                </button>
              </div>
            </div>

            {laborMode === "hourly" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                    عدد ساعات العمل المتوقعة
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={workHours}
                    onChange={(e) =>
                      setWorkHours(parseFloat(e.target.value) || 0)
                    }
                    className="w-full h-11 px-4 rounded-2xl bg-white border border-[#2E86C1]/25 text-[#1B4F72] font-medium tabular-nums focus:outline-none focus:border-[#2E86C1]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                    أجرة الساعة الواحدة ({currencyMeta.symbol})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="5"
                    value={hourlyRate}
                    onChange={(e) =>
                      setHourlyRate(parseFloat(e.target.value) || 0)
                    }
                    className="w-full h-11 px-4 rounded-2xl bg-white border border-[#2E86C1]/25 text-[#1B4F72] font-medium tabular-nums focus:outline-none focus:border-[#2E86C1]"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  قيمة أجرة اليد الإجمالية ({currencyMeta.symbol})
                </label>
                <input
                  type="number"
                  min="0"
                  step="5"
                  value={laborFixedFee}
                  onChange={(e) =>
                    setLaborFixedFee(parseFloat(e.target.value) || 0)
                  }
                  className="w-full h-11 px-4 rounded-2xl bg-white border border-[#2E86C1]/25 text-[#1B4F72] font-medium tabular-nums focus:outline-none focus:border-[#2E86C1]"
                />
              </div>
            )}
          </div>

          <div className="pt-1">
            <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
              <span className="font-medium text-[#1B4F72]">
                نسبة الربح المستهدفة للمشغل
              </span>
              <span className="font-display font-bold text-[#2E86C1] tabular-nums">
                {safeMargin}%
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="150"
              step="5"
              value={safeMargin}
              onChange={(e) => setProfitMarginPercent(Number(e.target.value))}
              className="w-full accent-[#2E86C1] cursor-pointer"
            />
          </div>

          <div className="pt-5 border-t border-[#2E86C1]/15 space-y-4">
            <h3 className="font-display text-base font-bold text-[#1B4F72]">
              بيانات الموديل لصياغة عرض التفصيل للزبونة
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  نوع القطعة / الموديل
                </label>
                <input
                  type="text"
                  value={garmentType}
                  onChange={(e) => setGarmentType(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#2E86C1]/20 text-sm text-[#231928] focus:outline-none focus:border-[#2E86C1]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  مدة التنفيذ (أيام)
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={deliveryDays}
                  onChange={(e) =>
                    setDeliveryDays(parseInt(e.target.value, 10) || 1)
                  }
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#2E86C1]/20 text-sm font-medium tabular-nums text-[#1B4F72] focus:outline-none focus:border-[#2E86C1]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  وصف القماش والبطانة
                </label>
                <input
                  type="text"
                  value={fabricDetails}
                  onChange={(e) => setFabricDetails(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#2E86C1]/20 text-sm text-[#231928] focus:outline-none focus:border-[#2E86C1]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  تفاصيل الخياطة والتشطيب
                </label>
                <input
                  type="text"
                  value={craftDetails}
                  onChange={(e) => setCraftDetails(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#2E86C1]/20 text-sm text-[#231928] focus:outline-none focus:border-[#2E86C1]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Summary Card — Indigo Navy Signature */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#1B4F72] text-white rounded-3xl p-6 sm:p-8 shadow-[0_12px_40px_rgba(27,79,114,0.24)] border border-[#2E86C1]/40 space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <p className="text-xs text-[#AED6F1] font-medium">
                  مشغل الخياطة والتفصيل · {currencyMeta.code}
                </p>
                <h3 className="font-display text-lg font-bold text-white mt-0.5">
                  ملخص تسعيرة التفصيل
                </h3>
              </div>
              <TrendingUp className="w-5 h-5 text-[#85C1E9] shrink-0" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 rounded-2xl p-4 border border-white/15">
                <p className="text-xs text-[#D6EAF8]">سعر التفصيل المقترح</p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#F5D799] mt-1 tabular-nums">
                  {formatMoney(suggestedSellingPrice, currency)}
                </p>
              </div>
              <div className="bg-white/10 rounded-2xl p-4 border border-white/15">
                <p className="text-xs text-[#D6EAF8]">صافي ربح المشغل</p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1 tabular-nums">
                  {formatMoney(netProfit, currency)}
                </p>
              </div>
            </div>

            <dl className="space-y-3 text-sm pt-2">
              <div className="flex items-center justify-between text-white/85">
                <dt>القماش ومستلزمات الخياطة</dt>
                <dd className="font-medium text-white tabular-nums">
                  {formatMoney(safeFabric + safeSupplies, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-white/85">
                <dt>قيمة أجرة اليد ({laborMode === "hourly" ? `${workHours} س` : "مقطوع"})</dt>
                <dd className="font-medium text-white tabular-nums">
                  {formatMoney(computedLabor, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/15 font-bold">
                <dt className="text-[#AED6F1]">إجمالي التكلفة التشغيلية</dt>
                <dd className="text-white tabular-nums">
                  {formatMoney(totalCost, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-xs text-[#D6EAF8]">
                <dt>العائد الكلي لمجهودك (أجرة اليد + الربح)</dt>
                <dd className="font-bold text-[#F5D799] tabular-nums">
                  {formatMoney(computedLabor + netProfit, currency)}
                </dd>
              </div>
            </dl>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleGenerateOffer}
                disabled={aiLoading}
                className={`w-full min-h-[48px] px-5 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isTrial
                    ? "bg-white/15 hover:bg-white/20 text-[#D6EAF8] border border-[#85C1E9]/45"
                    : "bg-[#2E86C1] hover:bg-[#2471A3] disabled:opacity-70 text-white"
                }`}
              >
                {isTrial ? (
                  <>
                    <Lock className="w-4 h-4 text-[#F5D799]" />
                    <span>صياغة عرض تفصيل واقتراح موديل (النسخة الكاملة)</span>
                  </>
                ) : aiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جارٍ صياغة عرض التفصيل الجذاب...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#F5D799]" />
                    <span>صياغة عرض تفصيل جذاب واقتراح تنسيق</span>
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
                      `${garmentType} · ${formatMoney(suggestedSellingPrice, currency)}`
                    );
                  }}
                  className="w-full min-h-[44px] px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/18 text-white border border-white/15 font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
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
            <div className="bg-white rounded-3xl p-6 shadow-[0_6px_28px_rgba(46,134,193,0.1)] border border-[#2E86C1]/30 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#2E86C1]" />
                  <h4 className="font-display font-bold text-base text-[#1B4F72]">
                    عرض التفصيل المقترح للزبونة
                  </h4>
                </div>
                <CopyButton
                  text={`${aiResult.offerHeadline}\n\n${aiResult.tailoringOffer}\n\nنصيحة التنسيق:\n${aiResult.stylingTips}\n\n${aiResult.socialCaption}`}
                  onCopied={() => onNotify("تم نسخ عرض التفصيل الكامل")}
                  label="نسخ الكل"
                />
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#2E86C1]">
                      عنوان العرض
                    </span>
                    <CopyButton
                      text={aiResult.offerHeadline}
                      onCopied={() => onNotify("تم نسخ عنوان العرض")}
                    />
                  </div>
                  <p className="font-display font-bold text-base text-[#1B4F72]">
                    {aiResult.offerHeadline}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#2E86C1]">
                      رسالة عرض التفصيل للواتساب
                    </span>
                    <CopyButton
                      text={aiResult.tailoringOffer}
                      onCopied={() => onNotify("تم نسخ نص العرض")}
                    />
                  </div>
                  <p className="text-sm text-[#352C3B] leading-relaxed">
                    {aiResult.tailoringOffer}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#EBF5FB] border border-[#2E86C1]/20 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#1B4F72]">
                      اقتراح تنسيق الموديل والأقمشة
                    </span>
                    <CopyButton
                      text={aiResult.stylingTips}
                      onCopied={() => onNotify("تم نسخ اقتراح التنسيق")}
                    />
                  </div>
                  <p className="text-sm text-[#1B4F72] leading-relaxed">
                    {aiResult.stylingTips}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#2E86C1]">
                      كابشن السوشيال ميديا
                    </span>
                    <CopyButton
                      text={aiResult.socialCaption}
                      onCopied={() => onNotify("تم نسخ الكابشن")}
                    />
                  </div>
                  <p className="text-sm text-[#352C3B] leading-relaxed">
                    {aiResult.socialCaption}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {suggestedSellingPrice > 0 && (
        <VipToolsSection
          studioId="tailoring"
          currency={currency}
          unitProfit={netProfit}
          suggestedPrice={suggestedSellingPrice}
          productName={garmentType}
          qualityDetails={`${fabricDetails} · ${craftDetails}`}
          unitLabel="قطعة"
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
        defaultSpecialty="tailoring"
        allowSpecialtySwitch={false}
        allowedSpecialties={["tailoring"]}
        initialProductName={garmentType}
        initialProductDetails={`${fabricDetails} · ${craftDetails}`}
        initialBaseCost={totalCost}
        initialBasePrice={suggestedSellingPrice}
        isTrial={isTrial}
        onUpgradeRequest={onUpgradeRequest}
        onNotify={onNotify}
        onActionComplete={onActionComplete}
      />
    </div>
  );
}
