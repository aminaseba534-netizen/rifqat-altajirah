import { useState } from "react";
import { BookmarkCheck, Loader2, Lock, Scissors, Sparkles, TrendingUp } from "lucide-react";
import {
  CURRENCIES,
  formatMoney,
  type AiAbayaResult,
  type CurrencyCode,
} from "../types";
import { CopyButton } from "./CopyButton";
import { GeniusLabSection } from "./GeniusLabSection";
import { TrialLockBanner } from "./TrialLockBanner";
import { VipToolsSection } from "./VipToolsSection";

interface AbayaStudioProps {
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

export function AbayaStudio({
  currency,
  brandName,
  brandLogo,
  isTrial = false,
  onUpgradeRequest,
  onBrandNameChange,
  onNotify,
  onActionComplete,
  onSavePricing,
}: AbayaStudioProps) {
  const currencyMeta = CURRENCIES[currency];

  const [pieceType, setPieceType] = useState("عباية كلوش مسائية");
  const [fabricName, setFabricName] = useState("كريب حريري ياباني فاخر");
  const [embroideryStyle, setEmbroideryStyle] = useState("شك يدوي ناعم بخيوط ذهبية على الأكمام");
  const [occasion, setOccasion] = useState("الأمسيات الخاصة وحفلات الاستقبال");

  const [fabricMeters, setFabricMeters] = useState<number>(3.5);
  const [wastePercent, setWastePercent] = useState<number>(10);
  const [fabricPricePerMeter, setFabricPricePerMeter] = useState<number>(48);
  const [tailoringCost, setTailoringCost] = useState<number>(145);
  const [packagingCost, setPackagingCost] = useState<number>(28);
  const [profitMarginPercent, setProfitMarginPercent] = useState<number>(45);
  const [quantity, setQuantity] = useState<number>(1);

  const [aiResult, setAiResult] = useState<AiAbayaResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const safeMeters = Math.max(0, fabricMeters);
  const safeWaste = Math.max(0, Math.min(60, wastePercent));
  const safePricePerMeter = Math.max(0, fabricPricePerMeter);
  const safeTailoring = Math.max(0, tailoringCost);
  const safePackaging = Math.max(0, packagingCost);
  const safeMargin = Math.max(0, profitMarginPercent);
  const safeQty = Math.max(1, Math.round(quantity));

  const effectiveMeters = safeMeters * (1 + safeWaste / 100);
  const fabricTotalCost = effectiveMeters * safePricePerMeter;
  const totalUnitCost = fabricTotalCost + safeTailoring + safePackaging;
  const unitProfit = totalUnitCost * (safeMargin / 100);
  const suggestedSellingPrice = totalUnitCost + unitProfit;

  const batchTotalCost = totalUnitCost * safeQty;
  const batchTotalProfit = unitProfit * safeQty;
  const batchTotalMeters = effectiveMeters * safeQty;

  const [trialNoticeVisible, setTrialNoticeVisible] = useState(false);

  const handleGenerateCopy = async () => {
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
          mode: "abaya",
          brandName: brandName?.trim(),
          pieceType,
          fabricName,
          embroideryStyle,
          occasion,
          suggestedPrice: formatMoney(suggestedSellingPrice, currency),
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error || "تعذر توليد الوصف التسويقي.");
      }
      setAiResult(json.data as AiAbayaResult);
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
        {/* Calculator Form Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-[0_6px_28px_rgba(20,20,20,0.05)] border border-[#141414]/8 space-y-6">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#141414]/8">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#141414] text-[#C5A059] flex items-center justify-center shrink-0">
                <Scissors className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#141414]">
                  حاسبة الأتيليه والقماش
                </h2>
                <p className="text-xs sm:text-sm text-[#6B5D73]">
                  احسبي الاستهلاك الفعلي مع نسبة الهدر وتكاليف الخياطة بدقة
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                طول القماش للقطعة (متر)
              </label>
              <input
                type="number"
                min="0"
                step="0.25"
                value={fabricMeters}
                onChange={(e) => setFabricMeters(parseFloat(e.target.value) || 0)}
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#141414]/12 text-[#141414] font-medium tabular-nums focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                نسبة الهدر المتوقعة (%)
              </label>
              <input
                type="number"
                min="0"
                max="60"
                step="1"
                value={wastePercent}
                onChange={(e) => setWastePercent(parseFloat(e.target.value) || 0)}
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#141414]/12 text-[#141414] font-medium tabular-nums focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                سعر المتر الواحد ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={fabricPricePerMeter}
                onChange={(e) =>
                  setFabricPricePerMeter(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#141414]/12 text-[#141414] font-medium tabular-nums focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                تكلفة الخياطة والتطريز ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={tailoringCost}
                onChange={(e) => setTailoringCost(parseFloat(e.target.value) || 0)}
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#141414]/12 text-[#141414] font-medium tabular-nums focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                التغليف والملحقات ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={packagingCost}
                onChange={(e) => setPackagingCost(parseFloat(e.target.value) || 0)}
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#141414]/12 text-[#141414] font-medium tabular-nums focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                عدد القطع في الدفعة
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 1)}
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#141414]/12 text-[#141414] font-medium tabular-nums focus:outline-none focus:border-[#C5A059]"
              />
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
              <span className="font-medium text-[#141414]">
                هامش الربح المستهدف
              </span>
              <span className="font-display font-bold text-[#C5A059] tabular-nums">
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
              className="w-full accent-[#141414] cursor-pointer"
            />
          </div>

          <div className="pt-5 border-t border-[#141414]/8 space-y-4">
            <h3 className="font-display text-base font-bold text-[#141414]">
              هوية القطعة للوصف التسويقي
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  نوع التصميم / القصة
                </label>
                <input
                  type="text"
                  value={pieceType}
                  onChange={(e) => setPieceType(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#141414]/12 text-sm text-[#141414] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  اسم الخامة والقماش
                </label>
                <input
                  type="text"
                  value={fabricName}
                  onChange={(e) => setFabricName(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#141414]/12 text-sm text-[#141414] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  تفاصيل التطريز أو الشك
                </label>
                <input
                  type="text"
                  value={embroideryStyle}
                  onChange={(e) => setEmbroideryStyle(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#141414]/12 text-sm text-[#141414] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  المناسبة المقترحة
                </label>
                <input
                  type="text"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#141414]/12 text-sm text-[#141414] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Instant Summary Card — Black & Gold Signature */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#141414] text-white rounded-3xl p-6 sm:p-8 shadow-[0_12px_40px_rgba(20,20,20,0.18)] space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="text-xs text-[#C5A059] font-medium">
                  ملخص التسعيرة الفوري · {currencyMeta.code}
                </p>
                <h3 className="font-display text-lg font-bold text-white mt-0.5">
                  بطاقة الأتيليه المالية
                </h3>
              </div>
              <TrendingUp className="w-5 h-5 text-[#C5A059] shrink-0" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/6 rounded-2xl p-4 border border-white/10">
                <p className="text-xs text-white/70">سعر البيع المقترح</p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#C5A059] mt-1 tabular-nums">
                  {formatMoney(suggestedSellingPrice, currency)}
                </p>
              </div>
              <div className="bg-white/6 rounded-2xl p-4 border border-white/10">
                <p className="text-xs text-white/70">صافي الربح للقطعة</p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1 tabular-nums">
                  {formatMoney(unitProfit, currency)}
                </p>
              </div>
            </div>

            <dl className="space-y-3 text-sm pt-2">
              <div className="flex items-center justify-between text-white/80">
                <dt>الاستهلاك الفعلي للقماش (شامل الهدر)</dt>
                <dd className="font-medium text-white tabular-nums">
                  {effectiveMeters.toFixed(2)} متر
                </dd>
              </div>
              <div className="flex items-center justify-between text-white/80">
                <dt>تكلفة القماش للقطعة</dt>
                <dd className="font-medium text-white tabular-nums">
                  {formatMoney(fabricTotalCost, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-white/80">
                <dt>الخياطة والتغليف</dt>
                <dd className="font-medium text-white tabular-nums">
                  {formatMoney(safeTailoring + safePackaging, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/10 font-bold">
                <dt className="text-[#E5C98B]">التكلفة الإجمالية للقطعة</dt>
                <dd className="text-white tabular-nums">
                  {formatMoney(totalUnitCost, currency)}
                </dd>
              </div>
              {safeQty > 1 && (
                <div className="pt-3 border-t border-white/10 space-y-2 text-xs text-white/75">
                  <div className="flex items-center justify-between">
                    <span>إجمالي قماش الدفعة ({safeQty} قطعة)</span>
                    <span className="tabular-nums text-white">
                      {batchTotalMeters.toFixed(2)} متر
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>إجمالي تكلفة الدفعة</span>
                    <span className="tabular-nums text-white">
                      {formatMoney(batchTotalCost, currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#C5A059] font-medium">
                    <span>صافي ربح الدفعة الكامل</span>
                    <span className="tabular-nums">
                      {formatMoney(batchTotalProfit, currency)}
                    </span>
                  </div>
                </div>
              )}
            </dl>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleGenerateCopy}
                disabled={aiLoading}
                className={`w-full min-h-[48px] px-5 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isTrial
                    ? "bg-white/15 hover:bg-white/20 text-[#F5D799] border border-[#C5A059]/50"
                    : "bg-[#C5A059] hover:bg-[#B48E46] disabled:opacity-70 text-[#141414]"
                }`}
              >
                {isTrial ? (
                  <>
                    <Lock className="w-4 h-4 text-[#C5A059]" />
                    <span>توليد الوصف التسويقي (النسخة الكاملة)</span>
                  </>
                ) : aiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جارٍ صياغة الوصف الفاخر...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>توليد وصف تسويقي فاخر للقطعة</span>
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
                      `${pieceType} · ${formatMoney(suggestedSellingPrice, currency)}`
                    );
                  }}
                  className="w-full min-h-[44px] px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/18 text-white border border-white/15 font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {isTrial ? (
                    <Lock className="w-4 h-4 text-[#C5A059]" />
                  ) : (
                    <BookmarkCheck className="w-4 h-4 text-[#C5A059]" />
                  )}
                  <span>
                    {isTrial
                      ? "حفظ التسعيرة والبطاقة (النسخة الكاملة)"
                      : "حفظ التسعيرة وإصدار بطاقة إنجازي ✨"}
                  </span>
                </button>
              )}

              {(isTrial && trialNoticeVisible) && (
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
            <div className="bg-white rounded-3xl p-6 shadow-[0_6px_28px_rgba(20,20,20,0.06)] border border-[#C5A059]/30 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#C5A059]" />
                  <h4 className="font-display font-bold text-base text-[#141414]">
                    الصياغة التسويقية المقترحة
                  </h4>
                </div>
                <CopyButton
                  text={`${aiResult.headline}\n\n${aiResult.description}\n\n${aiResult.socialCaption}`}
                  onCopied={() => onNotify("تم نسخ الوصف التسويقي الكامل")}
                  label="نسخ الكل"
                />
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#C5A059]">
                      العنوان الترويجي
                    </span>
                    <CopyButton
                      text={aiResult.headline}
                      onCopied={() => onNotify("تم نسخ العنوان الترويجي")}
                    />
                  </div>
                  <p className="font-display font-bold text-base text-[#141414]">
                    {aiResult.headline}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#C5A059]">
                      وصف المتجر والواتساب
                    </span>
                    <CopyButton
                      text={aiResult.description}
                      onCopied={() => onNotify("تم نسخ وصف المتجر")}
                    />
                  </div>
                  <p className="text-sm text-[#352C3B] leading-relaxed">
                    {aiResult.description}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#C5A059]">
                      تعليق تيك توك وإنستغرام
                    </span>
                    <CopyButton
                      text={aiResult.socialCaption}
                      onCopied={() => onNotify("تم نسخ تعليق السوشيال ميديا")}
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
          studioId="abaya"
          currency={currency}
          unitProfit={unitProfit}
          suggestedPrice={suggestedSellingPrice}
          productName={pieceType}
          qualityDetails={`${fabricName} · ${embroideryStyle}`}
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
        defaultSpecialty="abaya"
        allowSpecialtySwitch={false}
        allowedSpecialties={["abaya"]}
        initialProductName={pieceType}
        initialProductDetails={`${fabricName} · ${embroideryStyle}`}
        initialBaseCost={totalUnitCost}
        initialBasePrice={suggestedSellingPrice}
        isTrial={isTrial}
        onUpgradeRequest={onUpgradeRequest}
        onNotify={onNotify}
        onActionComplete={onActionComplete}
      />
    </div>
  );
}
