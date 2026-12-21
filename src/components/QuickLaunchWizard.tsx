import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Lock,
  Rocket,
  Sparkles,
  X,
} from "lucide-react";
import {
  CURRENCIES,
  formatMoney,
  type CurrencyCode,
  type StudioId,
  type VipPersuasionResult,
} from "../types";
import { CopyButton } from "./CopyButton";
import { TrialLockBanner } from "./TrialLockBanner";

interface QuickLaunchWizardProps {
  isOpen: boolean;
  onClose: () => void;
  currency: CurrencyCode;
  allowedSpecialties: StudioId[];
  initialBrandName: string;
  isTrial?: boolean;
  onUpgradeRequest?: () => void;
  onBrandNameChange: (name: string) => void;
  onActionComplete: () => void;
  onFinishLaunch: (payload: {
    brandName: string;
    productName: string;
    studioId: StudioId;
  }) => void;
  onNotify: (msg: string) => void;
}

const SPECIALTY_DEFAULTS: Record<
  StudioId,
  {
    label: string;
    product: string;
    details: string;
    cost: number;
    margin: number;
  }
> = {
  abaya: {
    label: "العبايات والأزياء",
    product: "عباية كلوش مسائية",
    details: "كريب حريري ياباني مع شك يدوي ذهبي على الأكمام",
    cost: 280,
    margin: 45,
  },
  perfume: {
    label: "العطور والبخور",
    product: "عطر مسك العود 50 مل",
    details: "تركيز 25% أو دو بارفان مع اللافندر الفرنسي والعود والفانيليا",
    cost: 65,
    margin: 65,
  },
  hospitality: {
    label: "الضيافة والمناسبات",
    product: "باقة ضيافة استقبال 40 ضيف",
    details: "قهوة عربية بالزعفران والهيل مع صواني تمر محشي وتوزيعات فاخرة",
    cost: 1250,
    margin: 40,
  },
  sweets: {
    label: "الحلويات والمخبوزات",
    product: "بوكس تارت الكراميل والبيكان",
    details: "زبدة فرنسية طبيعية وكراميل مملح في علبة فاخرة 12 حبة",
    cost: 70,
    margin: 55,
  },
  tailoring: {
    label: "الخياطة والتفصيل",
    product: "فستان مناسبات بقصة خصر محددة",
    details: "تفتة حريري ناعم مع تشطيب يدوي خفي وأزرار مغلفة",
    cost: 380,
    margin: 40,
  },
  handmade: {
    label: "المشاريع اليدوية",
    product: "شمعة صويا معطرة بعبق اللافندر",
    details: "شمع صويا نقي بزيوت فرنسية داخل كوب سيراميك يدوي",
    cost: 55,
    margin: 60,
  },
};

export function QuickLaunchWizard({
  isOpen,
  onClose,
  currency,
  allowedSpecialties,
  initialBrandName,
  isTrial = false,
  onUpgradeRequest,
  onBrandNameChange,
  onActionComplete,
  onFinishLaunch,
  onNotify,
}: QuickLaunchWizardProps) {
  const currencyMeta = CURRENCIES[currency];
  const initialSpec = allowedSpecialties[0] || "abaya";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [specialty, setSpecialty] = useState<StudioId>(initialSpec);
  const [brandName, setBrandName] = useState<string>(
    initialBrandName || "دار رِفقة"
  );
  const [productName, setProductName] = useState<string>(
    SPECIALTY_DEFAULTS[initialSpec].product
  );
  const [details, setDetails] = useState<string>(
    SPECIALTY_DEFAULTS[initialSpec].details
  );
  const [unitCost, setUnitCost] = useState<number>(
    SPECIALTY_DEFAULTS[initialSpec].cost
  );
  const [marginPct, setMarginPct] = useState<number>(
    SPECIALTY_DEFAULTS[initialSpec].margin
  );

  // Step 2 AI Marketing Copy
  const [marketingCopy, setMarketingCopy] = useState<string>("");
  const [copyLoading, setCopyLoading] = useState(false);
  const [copyError, setCopyError] = useState("");

  // Step 3 AI Persuasion
  const [situation, setSituation] = useState("تقول السعر مرتفع");
  const [persuasion, setPersuasion] = useState<VipPersuasionResult | null>(null);
  const [persuasionLoading, setPersuasionLoading] = useState(false);
  const [persuasionError, setPersuasionError] = useState("");

  if (!isOpen) return null;

  const safeCost = Math.max(0, unitCost);
  const safeMargin = Math.max(0, marginPct);
  const netProfit = safeCost * (safeMargin / 100);
  const suggestedPrice = safeCost + netProfit;

  const progressPercent = step === 1 ? 34 : step === 2 ? 68 : 100;

  const handleSpecialtySwitch = (next: StudioId) => {
    setSpecialty(next);
    const preset = SPECIALTY_DEFAULTS[next];
    setProductName(preset.product);
    setDetails(preset.details);
    setUnitCost(preset.cost);
    setMarginPct(preset.margin);
    setMarketingCopy("");
    setPersuasion(null);
  };

  const handleGenerateMarketing = async () => {
    if (isTrial) {
      onNotify("التوليد بالذكاء الاصطناعي متاح عند تفعيل النسخة الكاملة");
      return;
    }
    setCopyLoading(true);
    setCopyError("");
    try {
      const payload =
        specialty === "abaya"
          ? {
              mode: "abaya",
              brandName: brandName.trim(),
              pieceType: productName,
              fabricName: details,
              embroideryStyle: details,
              occasion: "المناسبات الراقية",
              suggestedPrice: formatMoney(suggestedPrice, currency),
            }
          : specialty === "perfume"
          ? {
              mode: "perfume",
              brandName: brandName.trim(),
              fragranceName: productName,
              dominantNotes: details,
              concentrationLabel: "أو دو بارفان مركز",
              productType: "عطر فاخر",
              vibe: "فخامة خليجية عصرية",
            }
          : specialty === "sweets"
          ? {
              mode: "sweets",
              brandName: brandName.trim(),
              itemName: productName,
              flavorProfile: details,
              piecesPerBox: 12,
              boxPrice: formatMoney(suggestedPrice, currency),
              piecePrice: formatMoney(suggestedPrice / 12, currency),
            }
          : specialty === "tailoring"
          ? {
              mode: "tailoring",
              brandName: brandName.trim(),
              garmentType: productName,
              fabricDetails: details,
              craftDetails: details,
              deliveryDays: 7,
              suggestedPrice: formatMoney(suggestedPrice, currency),
            }
          : specialty === "handmade"
          ? {
              mode: "handmade",
              brandName: brandName.trim(),
              category: "مشاريع يدوية فاخرة",
              productName,
              materials: details,
              usp: "صناعة يدوية متقنة بكميات محدودة",
              suggestedPrice: formatMoney(suggestedPrice, currency),
            }
          : {
              mode: "hospitality",
              brandName: brandName.trim(),
              eventType: productName,
              guestsCount: 40,
              hospitalityStyle: details,
              dialectRegion: "خليجية راقية",
            };

      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error || "تعذر توليد الوصف التسويقي.");
      }

      if (specialty === "abaya") {
        setMarketingCopy(
          `${json.data.headline}\n\n${json.data.description}\n\n${json.data.socialCaption}`
        );
      } else if (specialty === "perfume") {
        setMarketingCopy(
          `الافتتاحية: ${json.data.topNotes}\nالقلب: ${json.data.heartNotes}\nالقاعدة: ${json.data.baseNotes}\n\n${json.data.story}\n\nعبارة الزجاجة: «${json.data.bottleQuote}»`
        );
      } else if (specialty === "sweets") {
        setMarketingCopy(
          `${json.data.menuHeadline}\n\n${json.data.menuDescription}\n\nعبارة العلبة: «${json.data.boxWelcomeQuote}»\n\n${json.data.socialCaption}`
        );
      } else if (specialty === "tailoring") {
        setMarketingCopy(
          `${json.data.offerHeadline}\n\n${json.data.tailoringOffer}\n\nاقتراح التنسيق: ${json.data.stylingTips}`
        );
      } else if (specialty === "handmade") {
        setMarketingCopy(
          `${json.data.headline}\n\n${json.data.productPitch}\n\n${json.data.giftHighlight}\n\n${json.data.socialCaption}`
        );
      } else {
        setMarketingCopy(
          `${json.data.welcomePhrase}\n\nبطاقة الهدية: ${json.data.giftCardMessage}`
        );
      }
      onActionComplete();
    } catch (err) {
      setCopyError(
        err instanceof Error
          ? err.message
          : "حدث خطأ غير متوقع أثناء توليد الوصف."
      );
    } finally {
      setCopyLoading(false);
    }
  };

  const handleGeneratePersuasion = async () => {
    if (isTrial) {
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
          studioType: specialty,
          situation,
          productName,
          qualityDetails: details,
          suggestedPrice: formatMoney(suggestedPrice, currency),
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error || "تعذر توليد الرد.");
      }
      setPersuasion(json.data as VipPersuasionResult);
      onActionComplete();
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="وضع الإطلاق السريع"
      className="fixed inset-0 z-50 bg-[#231928]/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-[#FAF9F6] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-[0_24px_60px_rgba(35,25,40,0.28)] border border-[#C5A059]/40 my-auto space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#C5A059] text-[#141414] flex items-center justify-center shrink-0">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#C5A059]">
                وضع الإطلاق السريع · أطلقي منتجكِ في 10 دقائق
              </p>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#4A235A]">
                {step === 1
                  ? "الخطوة 1: تسعير المنتج"
                  : step === 2
                  ? "الخطوة 2: الوصف التسويقي"
                  : "الخطوة 3: رد الإقناع للزبائن"}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white border border-[#4A235A]/12 text-[#4A235A] flex items-center justify-center hover:bg-[#F3EFE6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Guided 3-Step Progress Bar */}
        <div className="bg-white rounded-2xl p-4 border border-[#4A235A]/10 space-y-3">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[#4A235A]">
              {step === 1
                ? "أنتِ في الخطوة الأولى · لنبدأ بالتسعير الصحيح"
                : step === 2
                ? "رائع! خطوة واحدة متبقية بعد الوصف لإطلاق منتجكِ"
                : "أنتِ على وشك إتمام تجهيز منتجكِ بالكامل ✨"}
            </span>
            <span className="font-bold text-[#C5A059] tabular-nums">
              {progressPercent}%
            </span>
          </div>

          <div className="h-2 w-full rounded-full bg-[#EFEAF6] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-l from-[#4A235A] to-[#C5A059] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-2 text-[11px] font-medium pt-1">
            {[
              { num: 1, title: "1. التسعير" },
              { num: 2, title: "2. الوصف التسويقي" },
              { num: 3, title: "3. رد الإقناع" },
            ].map((item) => {
              const done = step > item.num;
              const active = step === item.num;
              return (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => setStep(item.num as 1 | 2 | 3)}
                  className={`py-1.5 px-2 rounded-xl text-center transition-colors cursor-pointer truncate ${
                    active
                      ? "bg-[#4A235A] text-white"
                      : done
                      ? "bg-[#EEF3EE] text-[#2F4832]"
                      : "bg-[#FAF9F6] text-[#6B5D73]"
                  }`}
                >
                  {done ? `✓ ${item.title}` : item.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* STEP 1: Pricing */}
        {step === 1 && (
          <div className="space-y-4">
            {allowedSpecialties.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {allowedSpecialties.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSpecialtySwitch(id)}
                    className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      specialty === id
                        ? "bg-[#4A235A] text-white"
                        : "bg-white text-[#4A235A] border border-[#4A235A]/15"
                    }`}
                  >
                    {SPECIALTY_DEFAULTS[id].label}
                  </button>
                ))}
              </div>
            )}

            <div className="bg-white rounded-3xl p-5 border border-[#4A235A]/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  اسم متجركِ
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => {
                    setBrandName(e.target.value);
                    onBrandNameChange(e.target.value);
                  }}
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-sm text-[#231928] focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  اسم المنتج الجديد
                </label>
                <input
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-sm text-[#231928] focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  أهم ميزة أو خامة في المنتج
                </label>
                <input
                  type="text"
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-sm text-[#231928] focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  تكلفة تجهيز القطعة ({currencyMeta.symbol})
                </label>
                <input
                  type="number"
                  min="0"
                  value={unitCost}
                  onChange={(e) => setUnitCost(parseFloat(e.target.value) || 0)}
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-sm font-bold tabular-nums text-[#4A235A] focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A3E52] mb-1.5">
                  هامش الربح المطلوب (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="300"
                  value={marginPct}
                  onChange={(e) => setMarginPct(parseFloat(e.target.value) || 0)}
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-sm font-bold tabular-nums text-[#4A235A] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
            </div>

            <div className="bg-[#4A235A] text-white rounded-3xl p-5 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-[#E9D8FD]">سعر البيع المقترح</p>
                <p className="font-display text-2xl font-extrabold text-[#F5D799] mt-0.5 tabular-nums">
                  {formatMoney(suggestedPrice, currency)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#E9D8FD]">صافي ربحكِ</p>
                <p className="font-display text-2xl font-extrabold text-white mt-0.5 tabular-nums">
                  {formatMoney(netProfit, currency)}
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onActionComplete();
                  setStep(2);
                }}
                className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#4A235A] hover:bg-[#381845] text-white font-medium text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <span>التالي: الوصف التسويقي</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Marketing Copy */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-5 border border-[#4A235A]/10 space-y-4">
              <p className="text-sm text-[#4A3E52]">
                دعي الذكاء الاصطناعي يكتب لكِ وصفاً فاخراً لمنتج{" "}
                <strong className="text-[#4A235A]">{productName}</strong> بسعر{" "}
                <strong className="text-[#C5A059] tabular-nums">
                  {formatMoney(suggestedPrice, currency)}
                </strong>{" "}
                جاهزاً للنشر في إنستغرام والواتساب.
              </p>

              {isTrial && (
                <TrialLockBanner
                  title="صياغة الوصف بالذكاء الاصطناعي للنسخة الكاملة"
                  onUpgradeRequest={() => {
                    onClose();
                    onUpgradeRequest?.();
                  }}
                />
              )}

              <button
                type="button"
                onClick={handleGenerateMarketing}
                disabled={copyLoading}
                className={`w-full min-h-[48px] px-5 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer ${
                  isTrial
                    ? "bg-[#F7F1E3] hover:bg-[#EFE5CF] text-[#4A235A] border border-[#C5A059]/45"
                    : "bg-[#C5A059] hover:bg-[#B48E46] disabled:opacity-70 text-[#141414]"
                }`}
              >
                {isTrial ? (
                  <>
                    <Lock className="w-4 h-4 text-[#C5A059]" />
                    <span>توليد الوصف التسويقي (النسخة الكاملة)</span>
                  </>
                ) : copyLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جارٍ صياغة الوصف التسويقي...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>توليد الوصف التسويقي الآن</span>
                  </>
                )}
              </button>

              {copyError && (
                <p role="alert" className="text-xs text-[#8F2438]">
                  {copyError}
                </p>
              )}

              {marketingCopy && (
                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#C5A059]/30 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#4A235A]">
                      النص التسويقي الجاهز
                    </span>
                    <CopyButton
                      text={marketingCopy}
                      onCopied={() => onNotify("تم نسخ الوصف التسويقي")}
                    />
                  </div>
                  <p className="text-sm text-[#231928] whitespace-pre-line leading-relaxed">
                    {marketingCopy}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-white border border-[#4A235A]/15 text-[#4A235A] text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
                <span>السابق</span>
              </button>

              <button
                type="button"
                onClick={() => setStep(3)}
                className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#4A235A] hover:bg-[#381845] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>التالي: رد الإقناع للزبائن</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Persuasion Reply */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-5 border border-[#4A235A]/10 space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#4A3E52]">
                  تجهيز رد دبلوماسي استباقي لموقف الزبونة
                </label>
                <select
                  value={situation}
                  onChange={(e) => setSituation(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-sm text-[#231928]"
                >
                  <option value="تقول السعر مرتفع">تقول السعر مرتفع</option>
                  <option value="تطلب خصماً إضافياً">تطلب خصماً إضافياً</option>
                  <option value="مترددة في الطلب">مترددة في الطلب</option>
                  <option value="تسأل عن سبب تميز المنتج">
                    تسأل عن سبب تميز المنتج
                  </option>
                </select>
              </div>

              {isTrial && (
                <TrialLockBanner
                  title="رد الإقناع وإصدار البطاقات متاحان في النسخة الكاملة"
                  onUpgradeRequest={() => {
                    onClose();
                    onUpgradeRequest?.();
                  }}
                />
              )}

              <button
                type="button"
                onClick={handleGeneratePersuasion}
                disabled={persuasionLoading}
                className={`w-full min-h-[48px] px-5 py-3 rounded-2xl font-medium text-sm flex items-center justify-center gap-2 cursor-pointer ${
                  isTrial
                    ? "bg-[#F7F1E3] hover:bg-[#EFE5CF] text-[#4A235A] border border-[#C5A059]/45"
                    : "bg-[#4A235A] hover:bg-[#381845] disabled:opacity-70 text-white"
                }`}
              >
                {isTrial ? (
                  <>
                    <Lock className="w-4 h-4 text-[#C5A059]" />
                    <span>تجهيز رد الإقناع (النسخة الكاملة)</span>
                  </>
                ) : persuasionLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#C5A059]" />
                    <span>جارٍ تجهيز الرد الدبلوماسي...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#C5A059]" />
                    <span>تجهيز رد الإقناع الفوري</span>
                  </>
                )}
              </button>

              {persuasionError && (
                <p role="alert" className="text-xs text-[#8F2438]">
                  {persuasionError}
                </p>
              )}

              {persuasion && (
                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/12 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#4A235A]">
                      الرد الجاهز للواتساب والإنستغرام
                    </span>
                    <CopyButton
                      text={persuasion.diplomaticReply}
                      onCopied={() => onNotify("تم نسخ رد الإقناع")}
                    />
                  </div>
                  <p className="text-sm text-[#231928] leading-relaxed">
                    {persuasion.diplomaticReply}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-white border border-[#4A235A]/15 text-[#4A235A] text-sm font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
                <span>السابق</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isTrial) {
                    onNotify("إصدار وحفظ البطاقات متاح في النسخة الكاملة فقط");
                    return;
                  }
                  onFinishLaunch({
                    brandName: brandName.trim() || "دار رِفقة",
                    productName,
                    studioId: specialty,
                  });
                }}
                className={`min-h-[48px] px-6 py-3 rounded-2xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
                  isTrial
                    ? "bg-[#F7F1E3] text-[#4A235A] border border-[#C5A059]/45"
                    : "bg-[#C5A059] hover:bg-[#B48E46] text-[#141414] shadow-[0_6px_20px_rgba(197,160,89,0.3)]"
                }`}
              >
                {isTrial ? (
                  <>
                    <Lock className="w-4 h-4 text-[#C5A059]" />
                    <span>إصدار البطاقة (النسخة الكاملة)</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>إتمام التجهيز وإصدار بطاقة إنجازي ✨</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
