import { useState } from "react";
import {
  BookmarkCheck,
  CakeSlice,
  Loader2,
  Lock,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  CURRENCIES,
  formatMoney,
  type AiSweetsResult,
  type CurrencyCode,
} from "../types";
import { CopyButton } from "./CopyButton";
import { GeniusLabSection } from "./GeniusLabSection";
import { TrialLockBanner } from "./TrialLockBanner";
import { VipToolsSection } from "./VipToolsSection";

interface SweetsStudioProps {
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

export function SweetsStudio({
  currency,
  brandName,
  brandLogo,
  isTrial = false,
  onUpgradeRequest,
  onBrandNameChange,
  onNotify,
  onActionComplete,
  onSavePricing,
}: SweetsStudioProps) {
  const currencyMeta = CURRENCIES[currency];

  const [itemName, setItemName] = useState("تارت الكراميل المملح والبيكان");
  const [flavorProfile, setFlavorProfile] = useState(
    "زبدة فرنسية طبيعية، كراميل منزلي دافئ، وبيكان محمص"
  );

  const [totalIngredientsCost, setTotalIngredientsCost] = useState<number>(110);
  const [packagingCost, setPackagingCost] = useState<number>(34);
  const [totalPieces, setTotalPieces] = useState<number>(24);
  const [piecesPerBox, setPiecesPerBox] = useState<number>(12);
  const [profitMarginPercent, setProfitMarginPercent] = useState<number>(55);

  const [aiResult, setAiResult] = useState<AiSweetsResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [trialNoticeVisible, setTrialNoticeVisible] = useState(false);

  const safeIngredients = Math.max(0, totalIngredientsCost);
  const safePackaging = Math.max(0, packagingCost);
  const safeTotalPieces = Math.max(1, Math.round(totalPieces));
  const safePiecesPerBox = Math.max(1, Math.round(piecesPerBox));
  const safeMargin = Math.max(0, profitMarginPercent);

  const totalBatchCost = safeIngredients + safePackaging;
  const costPerPiece = totalBatchCost / safeTotalPieces;
  const profitPerPiece = costPerPiece * (safeMargin / 100);
  const pricePerPiece = costPerPiece + profitPerPiece;

  const costPerBox = costPerPiece * safePiecesPerBox;
  const profitPerBox = profitPerPiece * safePiecesPerBox;
  const pricePerBox = pricePerPiece * safePiecesPerBox;
  const boxesProduced = safeTotalPieces / safePiecesPerBox;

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
          mode: "sweets",
          brandName: brandName?.trim(),
          itemName,
          flavorProfile,
          piecesPerBox: safePiecesPerBox,
          boxPrice: formatMoney(pricePerBox, currency),
          piecePrice: formatMoney(pricePerPiece, currency),
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error || "تعذر توليد وصف المنيو.");
      }
      setAiResult(json.data as AiSweetsResult);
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
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-[0_6px_28px_rgba(217,136,128,0.10)] border border-[#D98880]/25 space-y-6">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#D98880]/20">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#FDF2F0] text-[#B0564D] border border-[#D98880]/35 flex items-center justify-center shrink-0">
                <CakeSlice className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#5B2823]">
                  حاسبة تقسيم الوصفات والعلب
                </h2>
                <p className="text-xs sm:text-sm text-[#6B5D73]">
                  اقسمي تكلفة الوصفة والتغليف على عدد الحبات لحساب سعر الحبة والعلبة بدقة
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                تكلفة المكونات الإجمالية ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={totalIngredientsCost}
                onChange={(e) =>
                  setTotalIngredientsCost(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#D98880]/35 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#D98880]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                تكلفة العلب والتغليف الكلية ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={packagingCost}
                onChange={(e) =>
                  setPackagingCost(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#D98880]/35 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#D98880]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                عدد الحبات / القطع الناتجة من الوصفة
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={totalPieces}
                onChange={(e) =>
                  setTotalPieces(parseInt(e.target.value, 10) || 1)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#D98880]/35 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#D98880]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                عدد الحبات في العلبة الواحدة
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={piecesPerBox}
                onChange={(e) =>
                  setPiecesPerBox(parseInt(e.target.value, 10) || 1)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#D98880]/35 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#D98880]"
              />
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
              <span className="font-medium text-[#5B2823]">
                نسبة الربح المستهدفة
              </span>
              <span className="font-display font-bold text-[#B0564D] tabular-nums">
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
              className="w-full accent-[#D98880] cursor-pointer"
            />
          </div>

          <div className="pt-5 border-t border-[#D98880]/20 space-y-4">
            <h3 className="font-display text-base font-bold text-[#5B2823]">
              تفاصيل الصنف لوصف المنيو وبطاقة العلبة
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  اسم الصنف / الحلى
                </label>
                <input
                  type="text"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#D98880]/30 text-sm text-[#231928] focus:outline-none focus:border-[#D98880]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  النكهات والمكونات المميزة
                </label>
                <input
                  type="text"
                  value={flavorProfile}
                  onChange={(e) => setFlavorProfile(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#D98880]/30 text-sm text-[#231928] focus:outline-none focus:border-[#D98880]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Summary Card — Warm Caramel Rose Signature */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#5B2823] text-white rounded-3xl p-6 sm:p-8 shadow-[0_12px_40px_rgba(91,40,35,0.22)] border border-[#D98880]/30 space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <p className="text-xs text-[#F2B5AE] font-medium">
                  مطبخ الحلويات والمخبوزات · {currencyMeta.code}
                </p>
                <h3 className="font-display text-lg font-bold text-white mt-0.5">
                  تسعيرة الحبة والعلبة
                </h3>
              </div>
              <TrendingUp className="w-5 h-5 text-[#D98880] shrink-0" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 rounded-2xl p-4 border border-[#D98880]/30">
                <p className="text-xs text-[#FADBD8]">
                  سعر بيع العلبة ({safePiecesPerBox} حبة)
                </p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#F5D799] mt-1 tabular-nums">
                  {formatMoney(pricePerBox, currency)}
                </p>
              </div>
              <div className="bg-white/10 rounded-2xl p-4 border border-[#D98880]/30">
                <p className="text-xs text-[#FADBD8]">سعر بيع الحبة الواحدة</p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1 tabular-nums">
                  {formatMoney(pricePerPiece, currency)}
                </p>
              </div>
            </div>

            <dl className="space-y-3 text-sm pt-2">
              <div className="flex items-center justify-between text-white/85">
                <dt>تكلفة الحبة الواحدة (مكونات + تغليف)</dt>
                <dd className="font-medium text-white tabular-nums">
                  {formatMoney(costPerPiece, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-white/85">
                <dt>تكلفة العلبة الواحدة ({safePiecesPerBox} حبة)</dt>
                <dd className="font-medium text-white tabular-nums">
                  {formatMoney(costPerBox, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-white/85">
                <dt>صافي ربح العلبة الواحدة</dt>
                <dd className="font-medium text-[#F5D799] tabular-nums">
                  {formatMoney(profitPerBox, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/15 font-bold">
                <dt className="text-[#F2B5AE]">
                  إنتاج الوصفة ({boxesProduced.toFixed(1)} علبة تقريباً)
                </dt>
                <dd className="text-white tabular-nums">
                  ربح {formatMoney(profitPerPiece * safeTotalPieces, currency)}
                </dd>
              </div>
            </dl>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleGenerateCopy}
                disabled={aiLoading}
                className={`w-full min-h-[48px] px-5 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isTrial
                    ? "bg-white/15 hover:bg-white/20 text-[#FADBD8] border border-[#D98880]/55"
                    : "bg-[#D98880] hover:bg-[#C9756D] disabled:opacity-70 text-[#2E110F]"
                }`}
              >
                {isTrial ? (
                  <>
                    <Lock className="w-4 h-4 text-[#F5D799]" />
                    <span>كتابة وصف المنيو وعبارة العلبة (النسخة الكاملة)</span>
                  </>
                ) : aiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جارٍ صياغة وصف شهي للمنيو...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>وصف شهي للمنيو وعبارة ترحيبية للعلبة</span>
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
                      `${itemName} · ${formatMoney(pricePerBox, currency)} للعلبة`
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
            <div className="bg-white rounded-3xl p-6 shadow-[0_6px_28px_rgba(217,136,128,0.12)] border border-[#D98880]/35 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D98880]" />
                  <h4 className="font-display font-bold text-base text-[#5B2823]">
                    وصف المنيو وعبارة العلبة الجاهزة
                  </h4>
                </div>
                <CopyButton
                  text={`${aiResult.menuHeadline}\n\n${aiResult.menuDescription}\n\nعبارة العلبة: «${aiResult.boxWelcomeQuote}»\n\n${aiResult.socialCaption}`}
                  onCopied={() => onNotify("تم نسخ محتوى المنيو والعلبة")}
                  label="نسخ الكل"
                />
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#B0564D]">
                      عنوان الصنف في المنيو
                    </span>
                    <CopyButton
                      text={aiResult.menuHeadline}
                      onCopied={() => onNotify("تم نسخ عنوان المنيو")}
                    />
                  </div>
                  <p className="font-display font-bold text-base text-[#5B2823]">
                    {aiResult.menuHeadline}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#B0564D]">
                      الوصف الشهي لقائمة الطعام والواتساب
                    </span>
                    <CopyButton
                      text={aiResult.menuDescription}
                      onCopied={() => onNotify("تم نسخ وصف المنيو")}
                    />
                  </div>
                  <p className="text-sm text-[#352C3B] leading-relaxed">
                    {aiResult.menuDescription}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FDF2F0] border border-[#D98880]/25 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#5B2823]">
                      عبارة ترحيبية للطباعة على علبة الحلويات
                    </span>
                    <CopyButton
                      text={aiResult.boxWelcomeQuote}
                      onCopied={() => onNotify("تم نسخ العبارة الترحيبية")}
                    />
                  </div>
                  <p className="font-display font-bold text-sm text-[#5B2823]">
                    «{aiResult.boxWelcomeQuote}»
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#B0564D]">
                      كابشن إنستغرام وسناب شات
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

      {pricePerBox > 0 && (
        <VipToolsSection
          studioId="sweets"
          currency={currency}
          unitProfit={profitPerBox}
          suggestedPrice={pricePerBox}
          productName={`${itemName} (علبة ${safePiecesPerBox} حبة)`}
          qualityDetails={flavorProfile}
          unitLabel="علبة"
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
        defaultSpecialty="sweets"
        allowSpecialtySwitch={false}
        allowedSpecialties={["sweets"]}
        initialProductName={itemName}
        initialProductDetails={flavorProfile}
        initialBaseCost={costPerBox}
        initialBasePrice={pricePerBox}
        isTrial={isTrial}
        onUpgradeRequest={onUpgradeRequest}
        onNotify={onNotify}
        onActionComplete={onActionComplete}
      />
    </div>
  );
}
