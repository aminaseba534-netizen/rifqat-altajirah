import { useState } from "react";
import {
  BookmarkCheck,
  Gem,
  Loader2,
  Lock,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  CURRENCIES,
  formatMoney,
  type AiHandmadeResult,
  type CurrencyCode,
} from "../types";
import { CopyButton } from "./CopyButton";
import { GeniusLabSection } from "./GeniusLabSection";
import { TrialLockBanner } from "./TrialLockBanner";
import { VipToolsSection } from "./VipToolsSection";

interface HandmadeStudioProps {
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

const HANDMADE_CATEGORIES = [
  "شموع معطرة",
  "إكسسوارات يدوية",
  "عناية وتجميل طبيعي",
  "هدايا وتجارة متنوعة",
];

export function HandmadeStudio({
  currency,
  brandName,
  brandLogo,
  isTrial = false,
  onUpgradeRequest,
  onBrandNameChange,
  onNotify,
  onActionComplete,
  onSavePricing,
}: HandmadeStudioProps) {
  const currencyMeta = CURRENCIES[currency];

  const [category, setCategory] = useState(HANDMADE_CATEGORIES[0]);
  const [productName, setProductName] = useState("شمعة صويا بعبق اللافندر والفانيليا");
  const [materials, setMaterials] = useState(
    "شمع صويا نباتي نقي، زيوت عطرية فرنسية، وعبوة سيراميك يدوية"
  );
  const [usp, setUsp] = useState("تُصب يدوياً بكميات محدودة وتدوم حتى 45 ساعة");

  const [rawMaterialsCost, setRawMaterialsCost] = useState<number>(32);
  const [packagingCost, setPackagingCost] = useState<number>(12);
  const [shippingCost, setShippingCost] = useState<number>(15);
  const [profitMarginPercent, setProfitMarginPercent] = useState<number>(60);
  const [quantity, setQuantity] = useState<number>(1);

  const [aiResult, setAiResult] = useState<AiHandmadeResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [trialNoticeVisible, setTrialNoticeVisible] = useState(false);

  const safeMaterials = Math.max(0, rawMaterialsCost);
  const safePackaging = Math.max(0, packagingCost);
  const safeShipping = Math.max(0, shippingCost);
  const safeMargin = Math.max(0, profitMarginPercent);
  const safeQty = Math.max(1, Math.round(quantity));

  const totalUnitCost = safeMaterials + safePackaging + safeShipping;
  const unitProfit = totalUnitCost * (safeMargin / 100);
  const suggestedSellingPrice = totalUnitCost + unitProfit;

  const batchTotalCost = totalUnitCost * safeQty;
  const batchTotalProfit = unitProfit * safeQty;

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
          mode: "handmade",
          brandName: brandName?.trim(),
          category,
          productName,
          materials,
          usp,
          suggestedPrice: formatMoney(suggestedSellingPrice, currency),
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error || "تعذر توليد النص التسويقي.");
      }
      setAiResult(json.data as AiHandmadeResult);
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
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-[0_6px_28px_rgba(185,119,14,0.09)] border border-[#B9770E]/20 space-y-6">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#B9770E]/15">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#FEF5E7] text-[#B9770E] border border-[#B9770E]/25 flex items-center justify-center shrink-0">
                <Gem className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#5B3A07]">
                  حاسبة المشاريع اليدوية والمتنوعة
                </h2>
                <p className="text-xs sm:text-sm text-[#6B5D73]">
                  شموع، إكسسوارات، عناية وتجميل، أو أي تجارة منزلية مرنة بخطوات واضحة
                </p>
              </div>
            </div>
          </div>

          {/* Quick Craft Category Selector */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#4A3E52]">
              تصنيف المشروع
            </span>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {HANDMADE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    category === cat
                      ? "bg-[#B9770E] text-white"
                      : "bg-[#FAF9F6] text-[#5B3A07] border border-[#B9770E]/25 hover:bg-[#FEF5E7]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                تكلفة المواد الخام للقطعة ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={rawMaterialsCost}
                onChange={(e) =>
                  setRawMaterialsCost(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#B9770E]/25 text-[#5B3A07] font-medium tabular-nums focus:outline-none focus:border-[#B9770E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                تكلفة التغليف والبطاقات ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={packagingCost}
                onChange={(e) =>
                  setPackagingCost(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#B9770E]/25 text-[#5B3A07] font-medium tabular-nums focus:outline-none focus:border-[#B9770E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                تكلفة الشحن / التوصيل ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={shippingCost}
                onChange={(e) =>
                  setShippingCost(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#B9770E]/25 text-[#5B3A07] font-medium tabular-nums focus:outline-none focus:border-[#B9770E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                عدد القطع في الطلبية / الدفعة
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) =>
                  setQuantity(parseInt(e.target.value, 10) || 1)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#B9770E]/25 text-[#5B3A07] font-medium tabular-nums focus:outline-none focus:border-[#B9770E]"
              />
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
              <span className="font-medium text-[#5B3A07]">
                نسبة الربح المستهدفة
              </span>
              <span className="font-display font-bold text-[#B9770E] tabular-nums">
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
              className="w-full accent-[#B9770E] cursor-pointer"
            />
          </div>

          <div className="pt-5 border-t border-[#B9770E]/15 space-y-4">
            <h3 className="font-display text-base font-bold text-[#5B3A07]">
              بيانات المنتج للتسويق الذكي
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  اسم المنتج
                </label>
                <input
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#B9770E]/20 text-sm text-[#231928] focus:outline-none focus:border-[#B9770E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  نقطة التميز الرئيسية
                </label>
                <input
                  type="text"
                  value={usp}
                  onChange={(e) => setUsp(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#B9770E]/20 text-sm text-[#231928] focus:outline-none focus:border-[#B9770E]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  الخامات والمكونات المستخدمة
                </label>
                <input
                  type="text"
                  value={materials}
                  onChange={(e) => setMaterials(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#B9770E]/20 text-sm text-[#231928] focus:outline-none focus:border-[#B9770E]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Summary Card — Bronze Gold Signature */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#5B3A07] text-white rounded-3xl p-6 sm:p-8 shadow-[0_12px_40px_rgba(91,58,7,0.22)] border border-[#B9770E]/45 space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <p className="text-xs text-[#FAD7A0] font-medium">
                  {category} · {currencyMeta.code}
                </p>
                <h3 className="font-display text-lg font-bold text-white mt-0.5">
                  بطاقة التسعير الشاملة
                </h3>
              </div>
              <TrendingUp className="w-5 h-5 text-[#F5B041] shrink-0" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 rounded-2xl p-4 border border-white/15">
                <p className="text-xs text-[#FDEBD0]">سعر البيع المقترح</p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#F5D799] mt-1 tabular-nums">
                  {formatMoney(suggestedSellingPrice, currency)}
                </p>
              </div>
              <div className="bg-white/10 rounded-2xl p-4 border border-white/15">
                <p className="text-xs text-[#FDEBD0]">صافي الربح للقطعة</p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1 tabular-nums">
                  {formatMoney(unitProfit, currency)}
                </p>
              </div>
            </div>

            <dl className="space-y-3 text-sm pt-2">
              <div className="flex items-center justify-between text-white/85">
                <dt>المواد الخام</dt>
                <dd className="font-medium text-white tabular-nums">
                  {formatMoney(safeMaterials, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-white/85">
                <dt>التغليف والشحن</dt>
                <dd className="font-medium text-white tabular-nums">
                  {formatMoney(safePackaging + safeShipping, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/15 font-bold">
                <dt className="text-[#FAD7A0]">التكلفة الإجمالية للوحدة</dt>
                <dd className="text-white tabular-nums">
                  {formatMoney(totalUnitCost, currency)}
                </dd>
              </div>
              {safeQty > 1 && (
                <div className="pt-3 border-t border-white/15 space-y-2 text-xs text-white/80">
                  <div className="flex items-center justify-between">
                    <span>إجمالي تكلفة الدفعة ({safeQty} قطعة)</span>
                    <span className="tabular-nums text-white">
                      {formatMoney(batchTotalCost, currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#F5D799] font-medium">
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
                    ? "bg-white/15 hover:bg-white/20 text-[#FDEBD0] border border-[#F5B041]/45"
                    : "bg-[#B9770E] hover:bg-[#9C640C] disabled:opacity-70 text-white"
                }`}
              >
                {isTrial ? (
                  <>
                    <Lock className="w-4 h-4 text-[#F5D799]" />
                    <span>وصف تسويقي للمتجر والستوري (النسخة الكاملة)</span>
                  </>
                ) : aiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جارٍ كتابة المحتوى التسويقي...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#F5D799]" />
                    <span>توليد وصف تسويقي فاخر للمنتج</span>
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
                      `${productName} · ${formatMoney(suggestedSellingPrice, currency)}`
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
            <div className="bg-white rounded-3xl p-6 shadow-[0_6px_28px_rgba(185,119,14,0.1)] border border-[#B9770E]/30 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#B9770E]" />
                  <h4 className="font-display font-bold text-base text-[#5B3A07]">
                    المحتوى التسويقي المقترح
                  </h4>
                </div>
                <CopyButton
                  text={`${aiResult.headline}\n\n${aiResult.productPitch}\n\n${aiResult.giftHighlight}\n\n${aiResult.socialCaption}`}
                  onCopied={() => onNotify("تم نسخ الوصف التسويقي الكامل")}
                  label="نسخ الكل"
                />
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#B9770E]">
                      العنوان الترويجي
                    </span>
                    <CopyButton
                      text={aiResult.headline}
                      onCopied={() => onNotify("تم نسخ العنوان")}
                    />
                  </div>
                  <p className="font-display font-bold text-base text-[#5B3A07]">
                    {aiResult.headline}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#B9770E]">
                      وصف المتجر والواتساب
                    </span>
                    <CopyButton
                      text={aiResult.productPitch}
                      onCopied={() => onNotify("تم نسخ الوصف")}
                    />
                  </div>
                  <p className="text-sm text-[#352C3B] leading-relaxed">
                    {aiResult.productPitch}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FEF5E7] border border-[#B9770E]/20 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#5B3A07]">
                      ميزة الإهداء والتغليف
                    </span>
                    <CopyButton
                      text={aiResult.giftHighlight}
                      onCopied={() => onNotify("تم نسخ عبارة الإهداء")}
                    />
                  </div>
                  <p className="text-sm text-[#5B3A07] leading-relaxed">
                    {aiResult.giftHighlight}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#B9770E]">
                      كابشن إنستغرام وتيك توك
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
          studioId="handmade"
          currency={currency}
          unitProfit={unitProfit}
          suggestedPrice={suggestedSellingPrice}
          productName={productName}
          qualityDetails={`${category} · ${materials}`}
          unitLabel="منتج"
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
        defaultSpecialty="handmade"
        allowSpecialtySwitch={false}
        allowedSpecialties={["handmade"]}
        initialProductName={productName}
        initialProductDetails={`${category} · ${materials}`}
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
