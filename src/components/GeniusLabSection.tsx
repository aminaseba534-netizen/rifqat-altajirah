import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle,
  Cpu,
  Layers,
  Loader2,
  Lock,
  Radar,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  CURRENCIES,
  formatMoney,
  type CurrencyCode,
  type GeniusBundleResult,
  type GeniusCriticResult,
  type GeniusRadarResult,
  type StudioId,
} from "../types";
import { CopyButton } from "./CopyButton";
import { TrialLockBanner } from "./TrialLockBanner";

interface GeniusLabSectionProps {
  currency: CurrencyCode;
  defaultSpecialty?: StudioId;
  allowSpecialtySwitch?: boolean;
  allowedSpecialties?: StudioId[];
  initialProductName?: string;
  initialProductDetails?: string;
  initialBaseCost?: number;
  initialBasePrice?: number;
  isTrial?: boolean;
  onUpgradeRequest?: () => void;
  onNotify: (msg: string) => void;
  onActionComplete?: () => void;
}

const SEASONS = [
  "رمضان",
  "عيد الفطر",
  "عيد الأضحى",
  "اليوم الوطني",
  "موسم الأعراس",
  "الشتاء",
];

const SPECIALTY_LABELS: Record<StudioId, string> = {
  abaya: "العبايات والأزياء",
  perfume: "العطور والبخور",
  hospitality: "الضيافة والمناسبات",
  sweets: "الحلويات والمخبوزات",
  tailoring: "الخياطة والتفصيل",
  handmade: "المشاريع اليدوية",
};

const DEFAULT_SAMPLE_BY_SPECIALTY: Record<
  StudioId,
  { name: string; details: string; cost: number; price: number }
> = {
  abaya: {
    name: "عباية كلوش مسائية بتطريز يدوي",
    details: "كريب حريري ياباني مع شك يدوي بخيوط ذهبية وتغليف فاخر",
    cost: 290,
    price: 440,
  },
  perfume: {
    name: "عطر سُكون العود واللافندر 50 مل",
    details: "تركيز بارفان 25% مع نوتات اللافندر والعود الكمبودي والفانيليا",
    cost: 68,
    price: 165,
  },
  hospitality: {
    name: "باقة ضيافة استقبال 40 ضيف",
    details: "4 دلال قهوة عربية بالهيل والزعفران، 2.6 كجم حلويات، و44 توزيعة",
    cost: 1450,
    price: 2100,
  },
  sweets: {
    name: "بوكس تارت الكراميل المملح (12 حبة)",
    details: "زبدة فرنسية طبيعية مع كراميل منزلي دافئ وبيكان محمص",
    cost: 72,
    price: 115,
  },
  tailoring: {
    name: "فستان مناسبات مفصل حسب الطلب",
    details: "تفتة حريري مع بطانة ناعمة وتشطيب يدوي خفي",
    cost: 405,
    price: 570,
  },
  handmade: {
    name: "شمعة صويا فاخرة بعبق اللافندر",
    details: "شمع صويا طبيعي 100% مع زيوت فرنسية وعبوة سيراميك يدوية",
    cost: 59,
    price: 95,
  },
};

type GeniusTab = "radar" | "critic" | "bundle";

export function GeniusLabSection({
  currency,
  defaultSpecialty = "abaya",
  allowSpecialtySwitch = true,
  allowedSpecialties = [
    "abaya",
    "perfume",
    "hospitality",
    "sweets",
    "tailoring",
    "handmade",
  ],
  initialProductName,
  initialProductDetails,
  initialBaseCost,
  initialBasePrice,
  isTrial = false,
  onUpgradeRequest,
  onNotify,
  onActionComplete,
}: GeniusLabSectionProps) {
  const currencyMeta = CURRENCIES[currency];
  const safeInitialSpecialty = allowedSpecialties.includes(defaultSpecialty)
    ? defaultSpecialty
    : allowedSpecialties[0] || "perfume";

  const [activeTab, setActiveTab] = useState<GeniusTab>("radar");
  const [specialty, setSpecialty] = useState<StudioId>(safeInitialSpecialty);

  // 1. Seasonal Radar State
  const [season, setSeason] = useState<string>(SEASONS[0]);
  const [radarResult, setRadarResult] = useState<GeniusRadarResult | null>(null);
  const [radarLoading, setRadarLoading] = useState(false);
  const [radarError, setRadarError] = useState("");

  // 2. Picky Customer Critic State
  const defaultSample = DEFAULT_SAMPLE_BY_SPECIALTY[safeInitialSpecialty];
  const [criticIdea, setCriticIdea] = useState<string>(
    initialProductName
      ? `${initialProductName}${initialProductDetails ? ` — ${initialProductDetails}` : ""}`
      : `${defaultSample.name} — ${defaultSample.details}`
  );
  const [criticPrice, setCriticPrice] = useState<number>(
    initialBasePrice && initialBasePrice > 0 ? Math.round(initialBasePrice) : defaultSample.price
  );
  const [criticResult, setCriticResult] = useState<GeniusCriticResult | null>(null);
  const [criticLoading, setCriticLoading] = useState(false);
  const [criticError, setCriticError] = useState("");

  // 3. Bundle Architect State
  const [bundleProductName, setBundleProductName] = useState<string>(
    initialProductName || defaultSample.name
  );
  const [bundleProductDetails, setBundleProductDetails] = useState<string>(
    initialProductDetails || defaultSample.details
  );
  const [bundleBaseCost, setBundleBaseCost] = useState<number>(
    initialBaseCost && initialBaseCost > 0 ? initialBaseCost : defaultSample.cost
  );
  const [bundleBasePrice, setBundleBasePrice] = useState<number>(
    initialBasePrice && initialBasePrice > 0 ? initialBasePrice : defaultSample.price
  );
  const [bundleResult, setBundleResult] = useState<GeniusBundleResult | null>(null);
  const [bundleLoading, setBundleLoading] = useState(false);
  const [bundleError, setBundleError] = useState("");

  // Sync when embedded inside a live studio calculator
  useEffect(() => {
    if (initialProductName) {
      setBundleProductName(initialProductName);
      setCriticIdea(
        `${initialProductName}${initialProductDetails ? ` — ${initialProductDetails}` : ""}`
      );
    }
    if (initialProductDetails) {
      setBundleProductDetails(initialProductDetails);
    }
    if (typeof initialBaseCost === "number" && initialBaseCost > 0) {
      setBundleBaseCost(initialBaseCost);
    }
    if (typeof initialBasePrice === "number" && initialBasePrice > 0) {
      setBundleBasePrice(initialBasePrice);
      setCriticPrice(Math.round(initialBasePrice));
    }
  }, [initialProductName, initialProductDetails, initialBaseCost, initialBasePrice]);

  const handleSpecialtyChange = (next: StudioId) => {
    setSpecialty(next);
    if (!initialProductName) {
      const sample = DEFAULT_SAMPLE_BY_SPECIALTY[next];
      setCriticIdea(`${sample.name} — ${sample.details}`);
      setCriticPrice(sample.price);
      setBundleProductName(sample.name);
      setBundleProductDetails(sample.details);
      setBundleBaseCost(sample.cost);
      setBundleBasePrice(sample.price);
    }
  };

  const handleRunRadar = async () => {
    if (isTrial) {
      onNotify("رادار المواسم بالذكاء الاصطناعي متاح عند تفعيل النسخة الكاملة");
      return;
    }
    setRadarLoading(true);
    setRadarError("");
    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "genius_radar",
          season,
          specialty,
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error || "تعذر تشغيل رادار المواسم.");
      }
      setRadarResult(json.data as GeniusRadarResult);
      onActionComplete?.();
    } catch (err) {
      setRadarError(
        err instanceof Error
          ? err.message
          : "حدث خطأ غير متوقع أثناء إعداد الخطة الموسمية."
      );
    } finally {
      setRadarLoading(false);
    }
  };

  const handleRunCritic = async () => {
    if (isTrial) {
      onNotify("اختبار الزبونة الناقدة متاح عند تفعيل النسخة الكاملة");
      return;
    }
    setCriticLoading(true);
    setCriticError("");
    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "genius_critic",
          specialty,
          productIdea: criticIdea,
          proposedPrice: formatMoney(criticPrice, currency),
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error || "تعذر إجراء اختبار الزبونة الناقدة.");
      }
      setCriticResult(json.data as GeniusCriticResult);
      onActionComplete?.();
    } catch (err) {
      setCriticError(
        err instanceof Error
          ? err.message
          : "حدث خطأ غير متوقع أثناء تقييم الفكرة."
      );
    } finally {
      setCriticLoading(false);
    }
  };

  const handleRunBundle = async () => {
    if (isTrial) {
      onNotify("مهندس الباقات الذكي متاح عند تفعيل النسخة الكاملة");
      return;
    }
    setBundleLoading(true);
    setBundleError("");
    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "genius_bundle",
          specialty,
          productName: bundleProductName,
          productDetails: bundleProductDetails,
          currencyCode: currency,
          baseCost: bundleBaseCost,
          basePrice: bundleBasePrice,
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error || "تعذر تصميم الباقة الربحية.");
      }
      setBundleResult(json.data as GeniusBundleResult);
      onActionComplete?.();
    } catch (err) {
      setBundleError(
        err instanceof Error
          ? err.message
          : "حدث خطأ غير متوقع أثناء تصميم الباقة."
      );
    } finally {
      setBundleLoading(false);
    }
  };

  // Safe financial math for Bundle Architect
  const safeBaseCost = Math.max(0, bundleBaseCost);
  const safeBasePrice = Math.max(0, bundleBasePrice);
  const baseProfit = safeBasePrice - safeBaseCost;

  const rawAddonCost = bundleResult?.addonEstimatedCost ?? safeBaseCost * 0.1;
  const addonCost = Math.max(1, Math.min(safeBaseCost * 0.45 || 50, rawAddonCost));
  const totalBundleCost = safeBaseCost + addonCost;
  const rawBundlePrice =
    bundleResult?.recommendedBundlePrice ?? safeBasePrice * 1.3;
  const finalBundlePrice = Math.max(
    rawBundlePrice,
    safeBasePrice + addonCost * 1.8
  );
  const bundleProfit = finalBundlePrice - totalBundleCost;
  const extraProfit = bundleProfit - baseProfit;
  const profitLiftPct =
    baseProfit > 0 ? Math.round((extraProfit / baseProfit) * 100) : 0;

  return (
    <section
      aria-label="غرفة العمليات الذكية"
      className="bg-white rounded-3xl p-6 sm:p-8 shadow-[0_10px_40px_rgba(74,35,90,0.07)] border border-[#4A235A]/15 space-y-6"
    >
      {/* Header + 3 Genius Lab Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#4A235A]/10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#4A235A] text-[#C5A059] flex items-center justify-center shrink-0">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#C5A059]">
              مختبر القرارات الاستراتيجية · Genius Lab
            </p>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#4A235A]">
              غرفة العمليات الذكية
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setActiveTab("radar")}
            className={`min-h-[42px] px-4 py-2 rounded-2xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "radar"
                ? "bg-[#4A235A] text-white"
                : "bg-[#FAF9F6] text-[#4A235A] border border-[#4A235A]/12 hover:bg-[#F3EFE6]"
            }`}
          >
            <Radar className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>رادار المواسم الذكي</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("critic")}
            className={`min-h-[42px] px-4 py-2 rounded-2xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "critic"
                ? "bg-[#4A235A] text-white"
                : "bg-[#FAF9F6] text-[#4A235A] border border-[#4A235A]/12 hover:bg-[#F3EFE6]"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>اختبار الزبونة الناقدة</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("bundle")}
            className={`min-h-[42px] px-4 py-2 rounded-2xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "bundle"
                ? "bg-[#4A235A] text-white"
                : "bg-[#FAF9F6] text-[#4A235A] border border-[#4A235A]/12 hover:bg-[#F3EFE6]"
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>مهندس الباقات ومضاعفة الأرباح</span>
          </button>
        </div>
      </div>

      {/* Trial Upgrade Banner inside Genius Lab */}
      {isTrial && (
        <TrialLockBanner
          title="غرفة العمليات الذكية متاحة في النسخة الكاملة"
          description="تعمل أدوات التخطيط بالذكاء الاصطناعي بالكامل عند ترقية الاشتراك وإدخال كود التفعيل المعتمد."
          onUpgradeRequest={onUpgradeRequest}
        />
      )}

      {/* Shared Specialty Selector (visible on Dashboard or when allowed) */}
      {allowSpecialtySwitch && allowedSpecialties.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF9F6] rounded-2xl px-4 py-3 border border-[#4A235A]/8">
          <span className="text-xs font-medium text-[#5A4C63]">
            التخصص المستهدف في غرفة العمليات:
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {allowedSpecialties.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => handleSpecialtyChange(id)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  specialty === id
                    ? "bg-[#4A235A] text-white"
                    : "bg-white text-[#4A235A] border border-[#4A235A]/12 hover:bg-[#F3EFE6]"
                }`}
              >
                {SPECIALTY_LABELS[id]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TOOL 1: Seasonal Radar */}
      {activeTab === "radar" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-4">
            <div className="space-y-1">
              <h4 className="font-display text-base font-bold text-[#231928]">
                رادار المواسم الذكي (Seasonal Radar)
              </h4>
              <p className="text-xs sm:text-sm text-[#5A4C63]">
                اختاري الموسم القادم لبناء خطة زمنية عكسية دقيقة مع أحدث ترندات الخليج في مجالك.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="genius-season-select"
                className="block text-xs font-medium text-[#4A3E52]"
              >
                الموسم القادم
              </label>
              <select
                id="genius-season-select"
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                className="w-full min-h-[46px] px-4 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-sm font-medium text-[#231928] focus:outline-none focus:border-[#C5A059]"
              >
                {SEASONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/8 text-xs text-[#5A4C63] space-y-1">
              <p>
                <span className="font-bold text-[#4A235A]">التخصص المختار:</span>{" "}
                {SPECIALTY_LABELS[specialty]}
              </p>
              <p>
                <span className="font-bold text-[#4A235A]">مخرجات الخطة:</span>{" "}
                جدول زمني عكسي + 3 ترندات خليجية رائجة
              </p>
            </div>

            <button
              type="button"
              onClick={handleRunRadar}
              disabled={radarLoading}
              className={`w-full min-h-[48px] px-5 py-3 rounded-2xl font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                isTrial
                  ? "bg-[#F7F1E3] hover:bg-[#EFE5CF] text-[#4A235A] border border-[#C5A059]/45"
                  : "bg-[#4A235A] hover:bg-[#381845] disabled:opacity-70 text-white"
              }`}
            >
              {isTrial ? (
                <>
                  <Lock className="w-4 h-4 text-[#C5A059]" />
                  <span>متاح في النسخة الكاملة فقط</span>
                </>
              ) : radarLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#C5A059]" />
                  <span>جارٍ رصد الموسم وبناء الخطة...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#C5A059]" />
                  <span>توليد الخطة الزمنية والترندات</span>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-8 space-y-4">
            {radarError && (
              <div
                role="alert"
                className="bg-[#FDF2F4] border border-[#8F2438]/20 text-[#8F2438] text-sm rounded-2xl p-4"
              >
                {radarError}
              </div>
            )}

            {radarResult ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F7F1E3] border border-[#C5A059]/30 rounded-2xl p-4">
                  <p className="text-xs sm:text-sm text-[#4A235A] font-medium leading-relaxed flex-1">
                    {radarResult.seasonOverview}
                  </p>
                  <CopyButton
                    text={`خطة موسم ${season} (${SPECIALTY_LABELS[specialty]})\n\n${radarResult.seasonOverview}\n\nالجدول الزمني العكسي:\n${radarResult.timeline
                      .map((t) => `- ${t.timing} (${t.phaseTitle}): ${t.action}`)
                      .join("\n")}\n\nترندات الخليج:\n${radarResult.gulfTrends
                      .map((g) => `- ${g.title}: ${g.detail}`)
                      .join("\n")}\n\nنصيحة ذهبية: ${radarResult.proTip}`}
                    onCopied={() => onNotify("تم نسخ الخطة الموسمية كاملة")}
                    label="نسخ الخطة"
                  />
                </div>

                {/* Reverse Timeline */}
                <div className="space-y-3">
                  <h5 className="font-display text-sm font-bold text-[#4A235A] inline-flex items-center gap-1.5">
                    <CalendarClock className="w-4 h-4 text-[#C5A059]" />
                    <span>العد التنازلي للتنفيذ والإطلاق</span>
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {radarResult.timeline.map((step, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/10 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[#C5A059]">
                            {step.timing}
                          </span>
                          <span className="text-[#6B5D73] tabular-nums">
                            0{idx + 1}
                          </span>
                        </div>
                        <p className="font-display font-bold text-sm text-[#4A235A]">
                          {step.phaseTitle}
                        </p>
                        <p className="text-xs sm:text-sm text-[#352C3B] leading-relaxed">
                          {step.action}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Gulf Trends */}
                <div className="space-y-3">
                  <h5 className="font-display text-sm font-bold text-[#4A235A] inline-flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-[#C5A059]" />
                    <span>ترندات الخليج الرائجة لموسم {season}</span>
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {radarResult.gulfTrends.map((trend, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-[#4A235A] text-white space-y-1.5"
                      >
                        <p className="font-display font-bold text-sm text-[#F5D799]">
                          {trend.title}
                        </p>
                        <p className="text-xs text-white/85 leading-relaxed">
                          {trend.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#C5A059]/30 text-xs sm:text-sm text-[#4A235A]">
                  <strong className="text-[#C5A059]">نصيحة الموسم: </strong>
                  {radarResult.proTip}
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[250px] rounded-2xl bg-[#FAF9F6] border border-dashed border-[#4A235A]/15 p-6 flex flex-col items-center justify-center text-center space-y-2">
                <Radar className="w-8 h-8 text-[#C5A059]" />
                <p className="font-display font-bold text-sm text-[#4A235A]">
                  استعدي للموسم قبل المنافسات
                </p>
                <p className="text-xs text-[#6B5D73] max-w-md">
                  حددي الموسم وتخصص مشروعك واضغطي على الزر لتحصلي على خطة عكسية بالمواعيد وترندات الألوان والعطور والضيافة في الخليج.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TOOL 2: Picky Customer Test */}
      {activeTab === "critic" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1">
              <h4 className="font-display text-base font-bold text-[#231928]">
                اختبار الزبونة الناقدة (Picky Customer Test)
              </h4>
              <p className="text-xs sm:text-sm text-[#5A4C63]">
                ضعي فكرة منتجك وسعره لنكشف لكِ نقاط الضعف المحتملة بعين زبونة خليجية ذواقة قبل التصنيع.
              </p>
            </div>

            <div>
              <label
                htmlFor="critic-idea-input"
                className="block text-xs font-medium text-[#4A3E52] mb-1.5"
              >
                فكرة المنتج ومواصفاته
              </label>
              <textarea
                id="critic-idea-input"
                rows={3}
                value={criticIdea}
                onChange={(e) => setCriticIdea(e.target.value)}
                className="w-full p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-sm text-[#231928] focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label
                htmlFor="critic-price-input"
                className="block text-xs font-medium text-[#4A3E52] mb-1.5"
              >
                السعر المقترح للبيع ({currencyMeta.symbol})
              </label>
              <input
                id="critic-price-input"
                type="number"
                min="0"
                step="5"
                value={criticPrice}
                onChange={(e) =>
                  setCriticPrice(parseFloat(e.target.value) || 0)
                }
                className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-[#4A235A] font-bold tabular-nums focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            <button
              type="button"
              onClick={handleRunCritic}
              disabled={criticLoading}
              className={`w-full min-h-[48px] px-5 py-3 rounded-2xl font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                isTrial
                  ? "bg-[#F7F1E3] hover:bg-[#EFE5CF] text-[#4A235A] border border-[#C5A059]/45"
                  : "bg-[#4A235A] hover:bg-[#381845] disabled:opacity-70 text-white"
              }`}
            >
              {isTrial ? (
                <>
                  <Lock className="w-4 h-4 text-[#C5A059]" />
                  <span>متاح في النسخة الكاملة فقط</span>
                </>
              ) : criticLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#C5A059]" />
                  <span>جارٍ فحص الفكرة بعين الزبونة...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#C5A059]" />
                  <span>تقييم الفكرة قبل التصنيع</span>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {criticError && (
              <div
                role="alert"
                className="bg-[#FDF2F4] border border-[#8F2438]/20 text-[#8F2438] text-sm rounded-2xl p-4"
              >
                {criticError}
              </div>
            )}

            {criticResult ? (
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-[#141414] text-white space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#C5A059]">
                      رأي الزبونة الخليجية الذواقة
                    </span>
                    <CopyButton
                      variant="dark"
                      text={`رأي الزبونة الذواقة:\n${criticResult.honestVerdict}\n\nتقييم السعر: ${criticResult.pricePerception}\n\nنقاط الانتباه:\n${criticResult.weaknesses
                        .map((w) => `- ${w}`)
                        .join("\n")}\n\n3 تحسينات فورية:\n${criticResult.improvements
                        .map((imp) => `- ${imp}`)
                        .join("\n")}`}
                      onCopied={() => onNotify("تم نسخ تقرير الزبونة الناقدة")}
                      label="نسخ التقرير"
                    />
                  </div>
                  <p className="text-sm leading-relaxed text-white/95">
                    {criticResult.honestVerdict}
                  </p>
                  <p className="text-xs text-[#E5C98B] pt-2 border-t border-white/10">
                    انطباع السعر: {criticResult.pricePerception}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#FDF2F4] border border-[#8F2438]/15 space-y-2.5">
                    <h5 className="font-display text-xs font-bold text-[#8F2438] inline-flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" />
                      <span>نقاط الضعف والمخاطر المحتملة</span>
                    </h5>
                    <ul className="space-y-2 text-xs sm:text-sm text-[#4B1A24]">
                      {criticResult.weaknesses.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#EEF3EE] border border-[#4F6F52]/20 space-y-2.5">
                    <h5 className="font-display text-xs font-bold text-[#2F4832] inline-flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-[#4F6F52]" />
                      <span>3 تحسينات فورية لرفع الجاذبية</span>
                    </h5>
                    <ul className="space-y-2 text-xs sm:text-sm text-[#243826]">
                      {criticResult.improvements.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {idx + 1}. {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[250px] rounded-2xl bg-[#FAF9F6] border border-dashed border-[#4A235A]/15 p-6 flex flex-col items-center justify-center text-center space-y-2">
                <ShieldAlert className="w-8 h-8 text-[#C5A059]" />
                <p className="font-display font-bold text-sm text-[#4A235A]">
                  اختبري منتجك قبل دفع تكلفة الإنتاج
                </p>
                <p className="text-xs text-[#6B5D73] max-w-md">
                  تقييم صريح يوضح لكِ هل السعر متناسب مع الفكرة وما الذي يجذب الزبونة الخليجية لإتمام الشراء فوراً.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TOOL 3: Bundle Architect */}
      {activeTab === "bundle" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1">
              <h4 className="font-display text-base font-bold text-[#231928]">
                مهندس الباقات ومضاعفة الأرباح (Bundle Architect)
              </h4>
              <p className="text-xs sm:text-sm text-[#5A4C63]">
                يحول منتجك المفرد إلى باقة VIP مع إضافة ذكية منخفضة التكلفة ترفع السعر وصافي الربح.
              </p>
            </div>

            <div>
              <label
                htmlFor="bundle-product-name"
                className="block text-xs font-medium text-[#4A3E52] mb-1.5"
              >
                المنتج الأساسي
              </label>
              <input
                id="bundle-product-name"
                type="text"
                value={bundleProductName}
                onChange={(e) => setBundleProductName(e.target.value)}
                className="w-full h-11 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-sm text-[#231928] focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="bundle-base-cost"
                  className="block text-xs font-medium text-[#4A3E52] mb-1.5"
                >
                  التكلفة ({currencyMeta.symbol})
                </label>
                <input
                  id="bundle-base-cost"
                  type="number"
                  min="0"
                  value={bundleBaseCost}
                  onChange={(e) =>
                    setBundleBaseCost(parseFloat(e.target.value) || 0)
                  }
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-sm font-bold tabular-nums text-[#231928] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
              <div>
                <label
                  htmlFor="bundle-base-price"
                  className="block text-xs font-medium text-[#4A3E52] mb-1.5"
                >
                  السعر المفرد ({currencyMeta.symbol})
                </label>
                <input
                  id="bundle-base-price"
                  type="number"
                  min="0"
                  value={bundleBasePrice}
                  onChange={(e) =>
                    setBundleBasePrice(parseFloat(e.target.value) || 0)
                  }
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-sm font-bold tabular-nums text-[#231928] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleRunBundle}
              disabled={bundleLoading}
              className={`w-full min-h-[48px] px-5 py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                isTrial
                  ? "bg-[#F7F1E3] hover:bg-[#EFE5CF] text-[#4A235A] border border-[#C5A059]/45"
                  : "bg-[#C5A059] hover:bg-[#B48E46] disabled:opacity-70 text-[#141414]"
              }`}
            >
              {isTrial ? (
                <>
                  <Lock className="w-4 h-4 text-[#C5A059]" />
                  <span>متاح في النسخة الكاملة فقط</span>
                </>
              ) : bundleLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جارٍ هندسة باقة VIP...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>ابتكار باقة VIP ومضاعفة الربح</span>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {bundleError && (
              <div
                role="alert"
                className="bg-[#FDF2F4] border border-[#8F2438]/20 text-[#8F2438] text-sm rounded-2xl p-4"
              >
                {bundleError}
              </div>
            )}

            {bundleResult ? (
              <div className="space-y-4">
                <div className="rounded-3xl bg-gradient-to-br from-[#4A235A] to-[#2B1236] text-white p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-4">
                    <div>
                      <p className="text-xs text-[#C5A059] font-medium">
                        مقترح باقة VIP الجاهز
                      </p>
                      <h5 className="font-display text-lg sm:text-xl font-extrabold mt-0.5">
                        {bundleResult.bundleTitle}
                      </h5>
                    </div>
                    {profitLiftPct > 0 && (
                      <span className="text-xs font-bold text-[#141414] bg-[#C5A059] px-3 py-1.5 rounded-xl tabular-nums">
                        +{profitLiftPct}% زيادة في الربح
                      </span>
                    )}
                  </div>

                  <div className="bg-white/10 rounded-2xl p-4 text-sm space-y-1">
                    <span className="text-xs font-medium text-[#E5C98B]">
                      الإضافة الذكية منخفضة التكلفة:
                    </span>
                    <p className="text-white leading-relaxed">
                      {bundleResult.lowCostAddon}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="bg-white/8 rounded-2xl p-3.5">
                      <p className="text-[11px] text-white/70">تكلفة الإضافة</p>
                      <p className="font-display font-bold text-base text-white mt-0.5 tabular-nums">
                        {formatMoney(addonCost, currency)}
                      </p>
                    </div>
                    <div className="bg-white/8 rounded-2xl p-3.5">
                      <p className="text-[11px] text-white/70">سعر باقة VIP</p>
                      <p className="font-display font-bold text-base text-[#C5A059] mt-0.5 tabular-nums">
                        {formatMoney(finalBundlePrice, currency)}
                      </p>
                    </div>
                    <div className="col-span-2 sm:col-span-1 bg-white/12 rounded-2xl p-3.5 border border-[#C5A059]/35">
                      <p className="text-[11px] text-[#F5D799]">
                        صافي ربح الباقة الجديد
                      </p>
                      <p className="font-display font-extrabold text-lg text-white mt-0.5 tabular-nums">
                        {formatMoney(bundleProfit, currency)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/12 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#4A235A]">
                      نص العرض التسويقي الجاهز للنشر
                    </span>
                    <CopyButton
                      text={`${bundleResult.bundleTitle}\n\n${bundleResult.bundlePitch}\n\nالسعر الخاص للباقة: ${formatMoney(finalBundlePrice, currency)}`}
                      onCopied={() => onNotify("تم نسخ عرض باقة VIP بنجاح")}
                      label="نسخ العرض"
                    />
                  </div>
                  <p className="text-sm text-[#231928] leading-relaxed">
                    {bundleResult.bundlePitch}
                  </p>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[250px] rounded-2xl bg-[#FAF9F6] border border-dashed border-[#4A235A]/15 p-6 flex flex-col items-center justify-center text-center space-y-2">
                <Layers className="w-8 h-8 text-[#C5A059]" />
                <p className="font-display font-bold text-sm text-[#4A235A]">
                  ضاعفي ربحك من نفس الزبونة
                </p>
                <p className="text-xs text-[#6B5D73] max-w-md">
                  بدلاً من بيع قطعة واحدة، سيبني لكِ الذكاء الاصطناعي باقة VIP فاخرة بإضافة بسيطة ترفع قيمة الطلب وصافي الربح.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
