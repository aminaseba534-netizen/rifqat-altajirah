import { useState } from "react";
import { BookmarkCheck, Coffee, Loader2, Lock, Sparkles, Gift } from "lucide-react";
import {
  CURRENCIES,
  formatMoney,
  type AiHospitalityResult,
  type CurrencyCode,
} from "../types";
import { CopyButton } from "./CopyButton";
import { GeniusLabSection } from "./GeniusLabSection";
import { TrialLockBanner } from "./TrialLockBanner";
import { VipToolsSection } from "./VipToolsSection";

interface HospitalityStudioProps {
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

export function HospitalityStudio({
  currency,
  brandName,
  brandLogo,
  isTrial = false,
  onUpgradeRequest,
  onBrandNameChange,
  onNotify,
  onActionComplete,
  onSavePricing,
}: HospitalityStudioProps) {
  const currencyMeta = CURRENCIES[currency];

  const [guestsCount, setGuestsCount] = useState<number>(40);
  const [coffeeTier, setCoffeeTier] = useState<"classic" | "generous">("generous");
  const [sweetsPerGuestGrams, setSweetsPerGuestGrams] = useState<number>(65);
  const [favorBufferPercent, setFavorBufferPercent] = useState<number>(10);

  const [coffeeCostPerKg, setCoffeeCostPerKg] = useState<number>(95);
  const [sweetsCostPerKg, setSweetsCostPerKg] = useState<number>(140);
  const [favorUnitCost, setFavorUnitCost] = useState<number>(18);
  const [setupAndTraysCost, setSetupAndTraysCost] = useState<number>(280);
  const [profitMarginPercent, setProfitMarginPercent] = useState<number>(40);

  const [eventType, setEventType] = useState("استقبال مولود ومناسبة عائلية");
  const [dialectRegion, setDialectRegion] = useState("خليجية راقية");

  const [aiResult, setAiResult] = useState<AiHospitalityResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const safeGuests = Math.max(5, Math.round(guestsCount));
  // Classic = 2.5 cups/guest (~125ml), Generous = 4 cups/guest (~200ml)
  const mlPerGuest = coffeeTier === "classic" ? 125 : 200;
  const totalCoffeeLiters = (safeGuests * mlPerGuest) / 1000;
  const dallahsCount = Math.ceil(totalCoffeeLiters / 1.0); // 1L per dallah
  // Standard Gulf Arabic coffee ratio ~55g coffee + 15g cardamom per liter
  const coffeeBeansGrams = totalCoffeeLiters * 55;
  const cardamomGrams = totalCoffeeLiters * 15;
  const coffeeKg = coffeeBeansGrams / 1000;

  const totalSweetsGrams = safeGuests * Math.max(20, sweetsPerGuestGrams);
  const sweetsKg = totalSweetsGrams / 1000;
  const traysCount = Math.max(1, Math.ceil(sweetsKg / 1.25)); // ~1.25kg per luxury tray

  const favorsTotalCount = Math.ceil(
    safeGuests * (1 + Math.max(0, favorBufferPercent) / 100)
  );

  const coffeeCost = coffeeKg * Math.max(0, coffeeCostPerKg);
  const sweetsCost = sweetsKg * Math.max(0, sweetsCostPerKg);
  const favorsCost = favorsTotalCount * Math.max(0, favorUnitCost);
  const totalEventCost =
    coffeeCost + sweetsCost + favorsCost + Math.max(0, setupAndTraysCost);

  const safeMargin = Math.max(0, profitMarginPercent);
  const netProfit = totalEventCost * (safeMargin / 100);
  const suggestedPackagePrice = totalEventCost + netProfit;
  const pricePerGuest = suggestedPackagePrice / safeGuests;

  const [trialNoticeVisible, setTrialNoticeVisible] = useState(false);

  const handleGeneratePhrases = async () => {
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
          mode: "hospitality",
          brandName: brandName?.trim(),
          eventType,
          guestsCount: safeGuests,
          hospitalityStyle: `ضيافة ${coffeeTier === "generous" ? "راهية" : "أنيقة"} تشمل ${dallahsCount} دلال قهوة، ${sweetsKg.toFixed(1)} كجم حلويات، و${favorsTotalCount} توزيعة`,
          dialectRegion,
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error || "تعذر توليد عبارات الضيافة.");
      }
      setAiResult(json.data as AiHospitalityResult);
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
        {/* Coordinator Inputs Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-[0_6px_28px_rgba(79,111,82,0.07)] border border-[#4F6F52]/15 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#4F6F52]/12">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#EEF3EE] text-[#355238] flex items-center justify-center shrink-0">
                <Coffee className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#2F4832]">
                  حاسبة مقادير الضيافة والمناسبات
                </h2>
                <p className="text-xs sm:text-sm text-[#5C6B5E]">
                  تقدير فوري للقهوة العربية والحلويات والتوزيعات حسب عدد الضيوف
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#EEF3EE] rounded-2xl">
              <button
                type="button"
                onClick={() => setCoffeeTier("classic")}
                className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                  coffeeTier === "classic"
                    ? "bg-[#4F6F52] text-white"
                    : "text-[#355238] hover:bg-white/70"
                }`}
              >
                ضيافة متزنة
              </button>
              <button
                type="button"
                onClick={() => setCoffeeTier("generous")}
                className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                  coffeeTier === "generous"
                    ? "bg-[#4F6F52] text-white"
                    : "text-[#355238] hover:bg-white/70"
                }`}
              >
                ضيافة راهية
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#3B4B3D] mb-1.5">
                عدد الضيوف المتوقع
              </label>
              <input
                type="number"
                min="5"
                step="5"
                value={guestsCount}
                onChange={(e) => setGuestsCount(parseInt(e.target.value, 10) || 5)}
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4F6F52]/20 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#4F6F52]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B4B3D] mb-1.5">
                حصة الحلويات والتمر للضيف (غم)
              </label>
              <input
                type="number"
                min="20"
                step="5"
                value={sweetsPerGuestGrams}
                onChange={(e) =>
                  setSweetsPerGuestGrams(parseFloat(e.target.value) || 20)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4F6F52]/20 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#4F6F52]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B4B3D] mb-1.5">
                احتياط التوزيعات (%)
              </label>
              <input
                type="number"
                min="0"
                max="40"
                step="5"
                value={favorBufferPercent}
                onChange={(e) =>
                  setFavorBufferPercent(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4F6F52]/20 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#4F6F52]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B4B3D] mb-1.5">
                تكلفة التوزيعة الواحدة ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={favorUnitCost}
                onChange={(e) =>
                  setFavorUnitCost(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4F6F52]/20 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#4F6F52]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B4B3D] mb-1.5">
                تكلفة كيلو القهوة والبهار ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="5"
                value={coffeeCostPerKg}
                onChange={(e) =>
                  setCoffeeCostPerKg(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4F6F52]/20 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#4F6F52]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B4B3D] mb-1.5">
                تكلفة كيلو الحلويات والتمر ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="5"
                value={sweetsCostPerKg}
                onChange={(e) =>
                  setSweetsCostPerKg(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4F6F52]/20 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#4F6F52]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#3B4B3D] mb-1.5">
                تكلفة الصواني والورود والتنسيق ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                step="10"
                value={setupAndTraysCost}
                onChange={(e) =>
                  setSetupAndTraysCost(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4F6F52]/20 text-[#231928] font-medium tabular-nums focus:outline-none focus:border-[#4F6F52]"
              />
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
              <span className="font-medium text-[#2F4832]">
                هامش الربح المستهدف للباقة
              </span>
              <span className="font-display font-bold text-[#4F6F52] tabular-nums">
                {safeMargin}%
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="120"
              step="5"
              value={safeMargin}
              onChange={(e) => setProfitMarginPercent(Number(e.target.value))}
              className="w-full accent-[#4F6F52] cursor-pointer"
            />
          </div>

          <div className="pt-5 border-t border-[#4F6F52]/12 space-y-4">
            <h3 className="font-display text-base font-bold text-[#2F4832]">
              طابع المناسبة للبطاقات الترحيبية
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#3B4B3D] mb-1.5">
                  نوع المناسبة
                </label>
                <input
                  type="text"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4F6F52]/20 text-sm text-[#231928] focus:outline-none focus:border-[#4F6F52]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3B4B3D] mb-1.5">
                  أسلوب اللهجة الخليجية
                </label>
                <select
                  value={dialectRegion}
                  onChange={(e) => setDialectRegion(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4F6F52]/20 text-sm text-[#231928] focus:outline-none focus:border-[#4F6F52]"
                >
                  <option value="خليجية راقية">خليجية راقية عامة</option>
                  <option value="سعودية نجدية وحجازية دافئة">سعودية راقية</option>
                  <option value="إماراتية أنيقة">إماراتية راقية</option>
                  <option value="كويتية لطيفة">كويتية راقية</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Instant Summary Card — Soft Sage Green Signature */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#334B36] text-white rounded-3xl p-6 sm:p-8 shadow-[0_12px_40px_rgba(51,75,54,0.2)] space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <p className="text-xs text-[#D3E4D5] font-medium">
                  باقة {safeGuests} ضيف · {formatMoney(pricePerGuest, currency)} / ضيف
                </p>
                <h3 className="font-display text-lg font-bold text-white mt-0.5">
                  خطة الكميات والتسعير
                </h3>
              </div>
              <Gift className="w-5 h-5 text-[#C5A059] shrink-0" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 rounded-2xl p-4 border border-white/15">
                <p className="text-xs text-[#D3E4D5]">سعر الباقة المقترح</p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1 tabular-nums">
                  {formatMoney(suggestedPackagePrice, currency)}
                </p>
              </div>
              <div className="bg-white/10 rounded-2xl p-4 border border-white/15">
                <p className="text-xs text-[#D3E4D5]">صافي الربح</p>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#F5D799] mt-1 tabular-nums">
                  {formatMoney(netProfit, currency)}
                </p>
              </div>
            </div>

            {/* Quantities Breakdown */}
            <div className="bg-black/15 rounded-2xl p-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#D3E4D5]">القهوة العربية ({dallahsCount} دلال)</span>
                <span className="font-medium text-white tabular-nums">
                  {coffeeBeansGrams.toFixed(0)} غم بن · {cardamomGrams.toFixed(0)} غم هيل
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#D3E4D5]">الحلويات والتمر ({traysCount} صواني)</span>
                <span className="font-medium text-white tabular-nums">
                  {sweetsKg.toFixed(2)} كجم
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#D3E4D5]">إجمالي التوزيعات (مع الاحتياط)</span>
                <span className="font-medium text-white tabular-nums">
                  {favorsTotalCount} توزيعة
                </span>
              </div>
              <div className="flex items-center justify-between pt-2.5 border-t border-white/12 font-bold">
                <span className="text-[#D3E4D5]">التكلفة التشغيلية الكلية</span>
                <span className="text-white tabular-nums">
                  {formatMoney(totalEventCost, currency)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleGeneratePhrases}
                disabled={aiLoading}
                className={`w-full min-h-[48px] px-5 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isTrial
                    ? "bg-white/15 hover:bg-white/22 text-[#F5D799] border border-[#C5A059]/50"
                    : "bg-[#C5A059] hover:bg-[#B48E46] disabled:opacity-70 text-[#1F2C21]"
                }`}
              >
                {isTrial ? (
                  <>
                    <Lock className="w-4 h-4 text-[#F5D799]" />
                    <span>توليد عبارات الضيافة (النسخة الكاملة)</span>
                  </>
                ) : aiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جارٍ صياغة العبارات الخليجية...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>توليد عبارات ترحيبية وبطاقات هدايا</span>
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
                      `باقة ${eventType} · ${formatMoney(suggestedPackagePrice, currency)}`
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
            <div className="bg-white rounded-3xl p-6 shadow-[0_6px_28px_rgba(79,111,82,0.08)] border border-[#4F6F52]/20 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#C5A059]" />
                  <h4 className="font-display font-bold text-base text-[#2F4832]">
                    عبارات الضيافة والإهداء
                  </h4>
                </div>
                <CopyButton
                  text={`${aiResult.welcomePhrase}\n\n${aiResult.giftCardMessage}\n\n${aiResult.eventTagline}`}
                  onCopied={() => onNotify("تم نسخ جميع عبارات الضيافة")}
                  label="نسخ الكل"
                />
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#4F6F52]">
                    عبارة الترحيب للمدخل
                  </span>
                  <CopyButton
                    text={aiResult.welcomePhrase}
                    onCopied={() => onNotify("تم نسخ عبارة الترحيب")}
                  />
                </div>
                <p className="text-sm font-medium text-[#231928] leading-relaxed">
                  {aiResult.welcomePhrase}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF9F6] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#4F6F52]">
                    عبارة بطاقة الهدايا والتوزيعات
                  </span>
                  <CopyButton
                    text={aiResult.giftCardMessage}
                    onCopied={() => onNotify("تم نسخ عبارة بطاقة الهدايا")}
                  />
                </div>
                <p className="text-sm font-medium text-[#231928] leading-relaxed">
                  {aiResult.giftCardMessage}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#EEF3EE] flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-medium text-[#4F6F52] block">
                    عبارة ملصقات التقديم
                  </span>
                  <p className="font-display font-bold text-sm text-[#2F4832] mt-0.5">
                    «{aiResult.eventTagline}»
                  </p>
                </div>
                <CopyButton
                  text={aiResult.eventTagline}
                  onCopied={() => onNotify("تم نسخ عبارة الملصق")}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {suggestedPackagePrice > 0 && (
        <VipToolsSection
          studioId="hospitality"
          currency={currency}
          unitProfit={netProfit}
          suggestedPrice={suggestedPackagePrice}
          productName={`باقة ${eventType}`}
          qualityDetails={`تجهيز ${safeGuests} ضيف · ${dallahsCount} دلال قهوة عربية، ${sweetsKg.toFixed(1)} كجم حلويات، و${favorsTotalCount} توزيعة`}
          unitLabel="باقة"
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
        defaultSpecialty="hospitality"
        allowSpecialtySwitch={false}
        allowedSpecialties={["hospitality"]}
        initialProductName={`باقة ${eventType}`}
        initialProductDetails={`تجهيز ${safeGuests} ضيف · ${dallahsCount} دلال قهوة عربية، ${sweetsKg.toFixed(1)} كجم حلويات، و${favorsTotalCount} توزيعة`}
        initialBaseCost={totalEventCost}
        initialBasePrice={suggestedPackagePrice}
        isTrial={isTrial}
        onUpgradeRequest={onUpgradeRequest}
        onNotify={onNotify}
        onActionComplete={onActionComplete}
      />
    </div>
  );
}
