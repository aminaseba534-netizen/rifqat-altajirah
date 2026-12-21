import { useEffect, useState } from "react";
import {
  ArrowRight,
  CakeSlice,
  CheckCircle2,
  ChevronDown,
  Coffee,
  Coins,
  FlaskConical,
  Gem,
  Lock,
  Rocket,
  Ruler,
  Scissors,
  Sparkles,
  Store,
} from "lucide-react";
import { AbayaStudio } from "./components/AbayaStudio";
import { ActivationGate } from "./components/ActivationGate";
import { BrandIdentityModal } from "./components/BrandIdentityModal";
import { GeniusLabSection } from "./components/GeniusLabSection";
import { HandmadeStudio } from "./components/HandmadeStudio";
import { HospitalityStudio } from "./components/HospitalityStudio";
import { LevelProgressBar } from "./components/LevelProgressBar";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { PerfumeStudio } from "./components/PerfumeStudio";
import { PWAInstallButton } from "./components/PWAInstallButton";
import { QuickLaunchWizard } from "./components/QuickLaunchWizard";
import { StoryShareModal } from "./components/StoryShareModal";
import { SweetsStudio } from "./components/SweetsStudio";
import { TailoringStudio } from "./components/TailoringStudio";
import { TrialLockBanner } from "./components/TrialLockBanner";
import {
  CURRENCIES,
  CURRENCY_GROUPS,
  STUDIO_IMAGES,
  type AccessTier,
  type CurrencyCode,
  type StudioId,
} from "./types";
import {
  getOrCreateDeviceId,
  normalizeTierType,
  STORAGE_KEY_ACTIVATION_STATUS,
  STORAGE_KEY_TIER_TYPE,
} from "./utils/supabaseClient";

const LEGACY_STORAGE_KEY_TIER = "rifqat_access_tier";
const LEGACY_STORAGE_KEY_CODE = "rifqat_access_code";
const STORAGE_KEY_CURRENCY = "rifqat_currency";
const STORAGE_KEY_PROGRESS = "rifqat_progress_count";
const STORAGE_KEY_BRAND = "rifqat_brand_name";
const STORAGE_KEY_BRAND_LOGO = "rifqat_brand_logo";
const STORAGE_KEY_BRAND_CONFIGURED = "rifqat_brand_configured";

interface StudioMeta {
  id: StudioId;
  title: string;
  shortTitle: string;
  subtitle: string;
  kicker: string;
  ctaLabel: string;
  accentBg: string;
  accentText: string;
  buttonBg: string;
  borderTint: string;
  icon: typeof Scissors;
}

const STUDIOS: StudioMeta[] = [
  {
    id: "abaya",
    title: "استوديو العبايات والأزياء",
    shortTitle: "استوديو العبايات",
    subtitle:
      "حاسبة استهلاك القماش والهدر، تكلفة الخياطة والتطريز، وهامش الربح مع صياغة وصف تسويقي فاخر للقطعة.",
    kicker: "أسود وذهبي · الأتيليه",
    ctaLabel: "افتحي استوديو العبايات",
    accentBg: "bg-[#141414]",
    accentText: "text-[#C5A059]",
    buttonBg: "bg-[#141414] hover:bg-[#2A2A2A] text-[#C5A059]",
    borderTint: "border-[#141414]/10",
    icon: Scissors,
  },
  {
    id: "perfume",
    title: "مختبر العطور والبخور",
    shortTitle: "مختبر العطور",
    subtitle:
      "حاسبة نسب الزيت العطري والكحول والمثبت بالملليلتر والغرام مع كتابة القصة العطرية وعبارة الزجاجة.",
    kicker: "لافندر وبنفسجي · التركيبات",
    ctaLabel: "افتحي مختبر العطور",
    accentBg: "bg-[#EFEAF6]",
    accentText: "text-[#4A235A]",
    buttonBg: "bg-[#4A235A] hover:bg-[#381845] text-white",
    borderTint: "border-[#6D4C96]/15",
    icon: FlaskConical,
  },
  {
    id: "hospitality",
    title: "منسّق الضيافة والمناسبات",
    shortTitle: "منسّق الضيافة",
    subtitle:
      "حاسبة كميات القهوة العربية والحلويات والتوزيعات حسب عدد الضيوف مع توليد عبارات ترحيبية وبطاقات هدايا.",
    kicker: "أخضر مريمي ناعم · الضيافة",
    ctaLabel: "افتحي منسّق الضيافة",
    accentBg: "bg-[#EEF3EE]",
    accentText: "text-[#355238]",
    buttonBg: "bg-[#4F6F52] hover:bg-[#3E5A41] text-white",
    borderTint: "border-[#4F6F52]/15",
    icon: Coffee,
  },
  {
    id: "sweets",
    title: "مطبخ الحلويات والمخبوزات",
    shortTitle: "مطبخ الحلويات",
    subtitle:
      "حاسبة تقسيم الوصفات والمكونات والعلب لتحديد تكلفة وسعر الحبة والعلبة مع كتابة وصف شهي للمنيو وعبارة العلبة.",
    kicker: "وردي كراميل دافئ · الحلويات",
    ctaLabel: "افتحي مطبخ الحلويات",
    accentBg: "bg-[#FDF2F0]",
    accentText: "text-[#B0564D]",
    buttonBg: "bg-[#D98880] hover:bg-[#C6746C] text-[#2E110F]",
    borderTint: "border-[#D98880]/25",
    icon: CakeSlice,
  },
  {
    id: "tailoring",
    title: "مشغل الخياطة والتفصيل",
    shortTitle: "مشغل التفصيل",
    subtitle:
      "حاسبة التفصيل الشاملة للقماش ومستلزمات الخياطة وأجرة اليد بالساعات مع صياغة عروض التفصيل وتنسيق الموديلات.",
    kicker: "أزرق نيلي أنيق · المشغل",
    ctaLabel: "افتحي مشغل التفصيل",
    accentBg: "bg-[#EBF5FB]",
    accentText: "text-[#1B4F72]",
    buttonBg: "bg-[#2E86C1] hover:bg-[#2471A3] text-white",
    borderTint: "border-[#2E86C1]/20",
    icon: Ruler,
  },
  {
    id: "handmade",
    title: "المشاريع اليدوية والمتنوعة",
    shortTitle: "المشاريع اليدوية",
    subtitle:
      "حاسبة مرنة للشموع والإكسسوارات ومنتجات العناية والهدايا تشمل الخامات والتغليف والشحن وصافي الربح.",
    kicker: "ذهبي برونزي · الإبداع اليدوي",
    ctaLabel: "افتحي قسم المشاريع اليدوية",
    accentBg: "bg-[#FEF5E7]",
    accentText: "text-[#5B3A07]",
    buttonBg: "bg-[#B9770E] hover:bg-[#9C640C] text-white",
    borderTint: "border-[#B9770E]/20",
    icon: Gem,
  },
];

export default function App() {
  const [accessTier, setAccessTier] = useState<AccessTier>(() => {
    try {
      const status = localStorage.getItem(STORAGE_KEY_ACTIVATION_STATUS);
      const rawTier = localStorage.getItem(STORAGE_KEY_TIER_TYPE);
      if (status === "active") {
        const normalized = normalizeTierType(rawTier);
        if (normalized) return normalized;
      }
      if (status === "trial" || rawTier === "trial") {
        return "trial";
      }
      return "none";
    } catch {
      return "none";
    }
  });

  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CURRENCY) as CurrencyCode | null;
      return saved && saved in CURRENCIES ? saved : "SAR";
    } catch {
      return "SAR";
    }
  });

  const [activeView, setActiveView] = useState<"dashboard" | StudioId>(() => {
    try {
      const status = localStorage.getItem(STORAGE_KEY_ACTIVATION_STATUS);
      const rawTier = localStorage.getItem(STORAGE_KEY_TIER_TYPE);
      if (status === "active") {
        const normalized = normalizeTierType(rawTier);
        if (normalized === "abaya") return "abaya";
        if (normalized === "perfume") return "perfume";
        if (normalized === "events") return "hospitality";
        if (normalized === "sweets") return "sweets";
        if (normalized === "tailoring") return "tailoring";
        if (normalized === "handmade") return "handmade";
      }
      return "dashboard";
    } catch {
      return "dashboard";
    }
  });
  const [toastMessage, setToastMessage] = useState<string>("");
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const [actionsCount, setActionsCount] = useState<number>(() => {
    try {
      const raw = Number(localStorage.getItem(STORAGE_KEY_PROGRESS) || "0");
      return Number.isFinite(raw) && raw >= 0 ? raw : 0;
    } catch {
      return 0;
    }
  });
  const [brandName, setBrandName] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_BRAND) || "دار رِفقة";
    } catch {
      return "دار رِفقة";
    }
  });
  const [brandLogo, setBrandLogo] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_BRAND_LOGO) || "";
    } catch {
      return "";
    }
  });
  const [brandConfigured, setBrandConfigured] = useState<boolean>(() => {
    try {
      return (
        localStorage.getItem(STORAGE_KEY_BRAND_CONFIGURED) === "1" ||
        Boolean(localStorage.getItem(STORAGE_KEY_BRAND_LOGO)) ||
        (Boolean(localStorage.getItem(STORAGE_KEY_BRAND)) &&
          localStorage.getItem(STORAGE_KEY_BRAND) !== "دار رِفقة")
      );
    } catch {
      return false;
    }
  });
  const [brandModalOpen, setBrandModalOpen] = useState(false);
  const [quickLaunchOpen, setQuickLaunchOpen] = useState(false);
  const [storyModal, setStoryModal] = useState<{
    isOpen: boolean;
    productLabel?: string;
  }>({ isOpen: false });

  useEffect(() => {
    getOrCreateDeviceId();
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(""), 2400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleActivate = (tier: AccessTier) => {
    setAccessTier(tier);
    if (tier === "abaya") {
      setActiveView("abaya");
    } else if (tier === "perfume") {
      setActiveView("perfume");
    } else if (tier === "events") {
      setActiveView("hospitality");
    } else if (tier === "sweets") {
      setActiveView("sweets");
    } else if (tier === "tailoring") {
      setActiveView("tailoring");
    } else if (tier === "handmade") {
      setActiveView("handmade");
    } else {
      setActiveView("dashboard");
    }
    try {
      localStorage.setItem(
        STORAGE_KEY_ACTIVATION_STATUS,
        tier === "trial" ? "trial" : "active"
      );
      localStorage.setItem(STORAGE_KEY_TIER_TYPE, tier);
      localStorage.removeItem(LEGACY_STORAGE_KEY_TIER);
      localStorage.removeItem(LEGACY_STORAGE_KEY_CODE);
    } catch {
      // ignore storage failure
    }
  };

  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    setCurrency(nextCurrency);
    try {
      localStorage.setItem(STORAGE_KEY_CURRENCY, nextCurrency);
    } catch {
      // ignore storage failure
    }
  };

  const handleResetActivation = () => {
    setAccessTier("none");
    setActiveView("dashboard");
    try {
      localStorage.removeItem(STORAGE_KEY_ACTIVATION_STATUS);
      localStorage.removeItem(STORAGE_KEY_TIER_TYPE);
      localStorage.removeItem(LEGACY_STORAGE_KEY_TIER);
      localStorage.removeItem(LEGACY_STORAGE_KEY_CODE);
    } catch {
      // ignore storage failure
    }
  };

  const isStudioUnlocked = (id: StudioId): boolean => {
    if (accessTier === "all" || accessTier === "trial") return true;
    if (accessTier === "abaya") return id === "abaya";
    if (accessTier === "perfume") return id === "perfume";
    if (accessTier === "events") return id === "hospitality";
    if (accessTier === "sweets") return id === "sweets";
    if (accessTier === "tailoring") return id === "tailoring";
    if (accessTier === "handmade") return id === "handmade";
    return false;
  };

  const incrementActions = () => {
    setActionsCount((prev) => {
      const next = prev + 1;
      try {
        localStorage.setItem(STORAGE_KEY_PROGRESS, String(next));
      } catch {
        // ignore storage failure
      }
      return next;
    });
  };

  const handleBrandNameChange = (name: string) => {
    setBrandName(name);
    if (name.trim() && name.trim() !== "دار رِفقة") {
      setBrandConfigured(true);
    }
    try {
      localStorage.setItem(STORAGE_KEY_BRAND, name);
      if (name.trim() && name.trim() !== "دار رِفقة") {
        localStorage.setItem(STORAGE_KEY_BRAND_CONFIGURED, "1");
      }
    } catch {
      // ignore storage failure
    }
  };

  const handleSaveBrandIdentity = (nextName: string, nextLogo: string) => {
    const cleaned = nextName.trim() || "دار رِفقة";
    setBrandName(cleaned);
    setBrandLogo(nextLogo);
    setBrandConfigured(true);
    try {
      localStorage.setItem(STORAGE_KEY_BRAND, cleaned);
      localStorage.setItem(STORAGE_KEY_BRAND_CONFIGURED, "1");
      if (nextLogo) {
        localStorage.setItem(STORAGE_KEY_BRAND_LOGO, nextLogo);
      } else {
        localStorage.removeItem(STORAGE_KEY_BRAND_LOGO);
      }
    } catch {
      setToastMessage("تعذر حفظ الشعار محلياً، يرجى اختيار صورة أصغر حجماً.");
      return;
    }
    setToastMessage("تم حفظ هوية متجركِ بنجاح ✨");
  };

  const handleSavePricing = (productLabel: string) => {
    incrementActions();
    setStoryModal({ isOpen: true, productLabel });
  };

  const openStudio = (id: StudioId) => {
    if (!isStudioUnlocked(id)) {
      setToastMessage("هذا القسم متاح عند تفعيل الباقة الشاملة أو الباقة المخصصة له");
      return;
    }
    setActiveView(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (accessTier === "none") {
    return <ActivationGate onActivate={handleActivate} />;
  }

  const isTrial = accessTier === "trial";
  const allowedSpecialties: StudioId[] =
    accessTier === "abaya"
      ? ["abaya"]
      : accessTier === "perfume"
      ? ["perfume"]
      : accessTier === "events"
      ? ["hospitality"]
      : accessTier === "sweets"
      ? ["sweets"]
      : accessTier === "tailoring"
      ? ["tailoring"]
      : accessTier === "handmade"
      ? ["handmade"]
      : [
          "abaya",
          "perfume",
          "hospitality",
          "sweets",
          "tailoring",
          "handmade",
        ];

  const activeStudioMeta =
    activeView !== "dashboard"
      ? STUDIOS.find((s) => s.id === activeView)
      : undefined;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#231928] flex flex-col">
      {/* Non-sticky Top Bar so mobile scrolling never covers content */}
      <header className="bg-[#FAF9F6] border-b border-[#4A235A]/8">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
          {/* Zone 1: Brand Wordmark + Custom Store Lockup */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setActiveView("dashboard")}
              className="font-display text-base sm:text-xl font-extrabold text-[#4A235A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              رِفقة التاجرة
            </button>

            {(brandConfigured || brandLogo) && (
              <div className="hidden sm:flex items-center gap-2 sm:gap-3 min-w-0">
                <span
                  aria-hidden="true"
                  className="w-px h-5 bg-[#C5A059]/45 shrink-0"
                />
                <button
                  type="button"
                  onClick={() => setBrandModalOpen(true)}
                  title="تعديل هوية متجري"
                  className="flex items-center gap-1.5 sm:gap-2 min-w-0 cursor-pointer group"
                >
                  {brandLogo ? (
                    <img
                      src={brandLogo}
                      alt={brandName}
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-[#C5A059] shadow-[0_2px_8px_rgba(197,160,89,0.22)] shrink-0"
                    />
                  ) : (
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#4A235A] text-[#C5A059] flex items-center justify-center shrink-0 border border-[#C5A059]/60">
                      <Store className="w-3.5 h-3.5" />
                    </span>
                  )}
                  <span className="text-xs sm:text-sm font-bold text-[#4A235A] group-hover:text-[#6D4C96] truncate max-w-[150px]">
                    {brandName}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Zone 2: Desktop Clean Text Nav Links */}
          <nav className="hidden xl:flex items-center gap-4 text-xs font-medium text-[#5A4C63]">
            <button
              type="button"
              onClick={() => setActiveView("dashboard")}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                activeView === "dashboard"
                  ? "text-[#4A235A] border-b-2 border-[#C5A059]"
                  : "hover:text-[#4A235A]"
              }`}
            >
              الرئيسية
            </button>
            {STUDIOS.map((studio) => {
              const unlocked = isStudioUnlocked(studio.id);
              return (
                <button
                  key={studio.id}
                  type="button"
                  onClick={() => openStudio(studio.id)}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer inline-flex items-center gap-1 ${
                    activeView === studio.id
                      ? "text-[#4A235A] border-b-2 border-[#C5A059]"
                      : unlocked
                      ? "hover:text-[#4A235A]"
                      : "opacity-50 hover:opacity-75"
                  }`}
                >
                  <span>{studio.shortTitle}</span>
                  {!unlocked && <Lock className="w-3 h-3" />}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: PWA Install, Brand Identity & Activation Action */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <PWAInstallButton
              compact
              onInstalledToast={(msg) => setToastMessage(msg)}
            />

            <button
              type="button"
              onClick={() => setBrandModalOpen(true)}
              className="px-2.5 sm:px-3.5 py-2 min-h-[40px] rounded-xl text-[11px] sm:text-xs font-semibold text-[#4A235A] bg-[#F7F1E3] hover:bg-[#EFE5CF] border border-[#C5A059]/40 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {brandLogo ? (
                <img
                  src={brandLogo}
                  alt={brandName}
                  className="w-5 h-5 rounded-full object-cover border border-[#C5A059] shrink-0"
                />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
              )}
              {brandConfigured ? (
                <span className="max-w-[78px] sm:max-w-[130px] truncate">
                  {brandName} ✨
                </span>
              ) : (
                <span>هوية متجري ✨</span>
              )}
            </button>

            <button
              type="button"
              onClick={handleResetActivation}
              className="px-2.5 sm:px-4 py-2 min-h-[40px] rounded-xl text-[11px] sm:text-xs font-medium text-[#4A235A] bg-white hover:bg-[#F4EFE4] border border-[#4A235A]/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {accessTier === "all" ? "تغيير الكود" : "تفعيل / ترقية"}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Horizontal Scrollable Navigation Strip (Single-Line, No Wrapping) */}
        <nav
          aria-label="التنقل السريع بين الأقسام"
          className="xl:hidden border-t border-[#4A235A]/6 px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar"
        >
          <button
            type="button"
            onClick={() => setActiveView("dashboard")}
            className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === "dashboard"
                ? "bg-[#4A235A] text-white"
                : "bg-white text-[#4A235A] border border-[#4A235A]/12"
            }`}
          >
            الرئيسية
          </button>
          {STUDIOS.map((studio) => {
            const unlocked = isStudioUnlocked(studio.id);
            const active = activeView === studio.id;
            const Icon = studio.icon;
            return (
              <button
                key={studio.id}
                type="button"
                onClick={() => openStudio(studio.id)}
                className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? "bg-[#4A235A] text-white"
                    : unlocked
                    ? "bg-white text-[#4A235A] border border-[#4A235A]/12"
                    : "bg-white/60 text-[#9A8EA3] border border-[#4A235A]/8"
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                <span>{studio.shortTitle}</span>
                {!unlocked && <Lock className="w-3 h-3 shrink-0" />}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
        {/* Dashboard Greeting & Arab World Currency Selector */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs sm:text-sm font-medium text-[#C5A059] inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>
                {accessTier === "abaya"
                  ? "باقة استوديو العبايات والأزياء"
                  : accessTier === "perfume"
                  ? "باقة مختبر العطور والبخور"
                  : accessTier === "events"
                  ? "باقة منسّق الضيافة والمناسبات"
                  : accessTier === "sweets"
                  ? "باقة مطبخ الحلويات والمخبوزات"
                  : accessTier === "tailoring"
                  ? "باقة مشغل الخياطة والتفصيل"
                  : accessTier === "handmade"
                  ? "باقة المشاريع اليدوية والمتنوعة"
                  : accessTier === "trial"
                  ? "وضع المعاينة المجانية المحدودة · الحاسبات مفتوحة"
                  : "العضوية الشاملة · جميع الأقسام الستة مفتوحة"}
              </span>
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#4A235A] text-balance">
              {activeStudioMeta
                ? activeStudioMeta.title
                : "أهلاً بكِ يا رائدة الأعمال"}
            </h1>
            <p className="text-sm sm:text-base text-[#5A4C63] max-w-2xl">
              {activeStudioMeta
                ? activeStudioMeta.subtitle
                : "اختاري عملة بلدك من القائمة ثم ابدئي بحساب التكلفة وصياغة المحتوى التسويقي بأسلوب عصري فاخر."}
            </p>
          </div>

          {/* Grouped Arab & International Currency Dropdown */}
          <div className="flex flex-col items-start md:items-end gap-2 shrink-0 w-full md:w-auto">
            <label
              htmlFor="currency-selector"
              className="text-xs font-medium text-[#6B5D73] inline-flex items-center gap-1.5"
            >
              <Coins className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>عملة التسعير المعتمدة</span>
            </label>
            <div className="relative w-full sm:w-72">
              <select
                id="currency-selector"
                value={currency}
                onChange={(e) =>
                  handleCurrencyChange(e.target.value as CurrencyCode)
                }
                className="w-full min-h-[46px] appearance-none bg-white text-[#4A235A] font-medium text-sm rounded-2xl border border-[#4A235A]/15 pr-4 pl-10 py-2.5 shadow-[0_4px_16px_rgba(74,35,90,0.05)] focus:outline-none focus:border-[#C5A059] focus:ring-2 focus:ring-[#C5A059]/20 cursor-pointer"
              >
                {CURRENCY_GROUPS.map((group) => (
                  <optgroup key={group.id} label={group.label}>
                    {group.codes.map((code) => {
                      const item = CURRENCIES[code];
                      return (
                        <option key={code} value={code}>
                          {item.optionText ||
                            `${item.label} (${item.code}) · ${item.symbol}`}
                        </option>
                      );
                    })}
                  </optgroup>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#4A235A] pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </section>

        {/* Dashboard Level Progress, Quick Launch CTA, 3 Large Studio Cards + Genius Lab */}
        {activeView === "dashboard" ? (
          <>
          {isTrial && (
            <TrialLockBanner
              title="معاينة مجانية محدودة لتجربة الحاسبات"
              description="يمكنكِ تجربة جميع حاسبات التكلفة والتسعير الفوري بحرية. لتفعيل التوليد بالذكاء الاصطناعي وحفظ بطاقات التغليف الجاهزة، يرجى شراء النسخة الكاملة وتفعيل كودكِ."
              onUpgradeRequest={handleResetActivation}
            />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-8">
              <LevelProgressBar actionsCount={actionsCount} />
            </div>
            <div className="lg:col-span-4">
              <button
                type="button"
                onClick={() => setQuickLaunchOpen(true)}
                className="w-full h-full min-h-[68px] px-5 py-4 rounded-3xl bg-[#C5A059] hover:bg-[#B48E46] text-[#141414] shadow-[0_8px_28px_rgba(197,160,89,0.28)] font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 transition-transform active:scale-[0.99] cursor-pointer"
              >
                <Rocket className="w-5 h-5 shrink-0" />
                <span className="text-right">
                  وضع الإطلاق السريع
                  <span className="block text-[11px] font-medium opacity-80">
                    أطلقي منتجكِ في 10 دقائق
                  </span>
                </span>
              </button>
            </div>
          </div>

          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {STUDIOS.map((studio) => {
              const Icon = studio.icon;
              const unlocked = isStudioUnlocked(studio.id);

              return (
                <article
                  key={studio.id}
                  className={`bg-white rounded-3xl overflow-hidden shadow-[0_8px_30px_rgba(74,35,90,0.06)] border ${studio.borderTint} flex flex-col justify-between transition-transform duration-200 ${
                    unlocked ? "hover:-translate-y-1" : "opacity-90"
                  }`}
                >
                  <div>
                    <div className="relative aspect-[16/9] overflow-hidden bg-[#EFEAF6]">
                      {!imgFailed[studio.id] ? (
                        <img
                          src={STUDIO_IMAGES[studio.id]}
                          alt={studio.title}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setImgFailed((prev) => ({
                              ...prev,
                              [studio.id]: true,
                            }))
                          }
                          className={`w-full h-full object-cover ${
                            !unlocked ? "grayscale-[35%] opacity-80" : ""
                          }`}
                        />
                      ) : (
                        <div className={`w-full h-full ${studio.accentBg}`} />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                      <div className="absolute bottom-3 right-4 left-4 flex items-center justify-between text-white">
                        <span className="text-xs font-medium text-white/90">
                          {studio.kicker}
                        </span>
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center ${studio.accentBg} ${studio.accentText}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>
                    </div>

                    <div className="p-6 space-y-3">
                      <h2 className="font-display text-xl font-bold text-[#231928]">
                        {studio.title}
                      </h2>
                      <p className="text-sm text-[#5A4C63] leading-relaxed">
                        {studio.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2">
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => openStudio(studio.id)}
                        className={`w-full min-h-[48px] px-5 py-3 rounded-2xl font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${studio.buttonBg}`}
                      >
                        <span>{studio.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4 rotate-180" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResetActivation}
                        className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#FAF9F6] hover:bg-[#F3EFE6] text-[#6B5D73] border border-[#4A235A]/15 font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Lock className="w-4 h-4 text-[#C5A059]" />
                        <span>متاح في الباقة الشاملة أو الباقة المخصصة</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </section>

          <GeniusLabSection
            currency={currency}
            defaultSpecialty={allowedSpecialties[0]}
            allowSpecialtySwitch={allowedSpecialties.length > 1}
            allowedSpecialties={allowedSpecialties}
            isTrial={isTrial}
            onUpgradeRequest={handleResetActivation}
            onNotify={(msg) => setToastMessage(msg)}
            onActionComplete={incrementActions}
          />
          </>
        ) : (
          /* Active Studio Workspace */
          <section className="space-y-6">
            {/* Single-line Horizontal Scrollable Studio Switcher */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => setActiveView("dashboard")}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-white hover:bg-[#F3EFE6] text-[#4A235A] border border-[#4A235A]/12 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>اللوحة الرئيسية</span>
              </button>

              {STUDIOS.map((studio) => {
                const unlocked = isStudioUnlocked(studio.id);
                const active = activeView === studio.id;
                return (
                  <button
                    key={studio.id}
                    type="button"
                    onClick={() => openStudio(studio.id)}
                    className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-[#4A235A] text-white"
                        : unlocked
                        ? "bg-white text-[#4A235A] border border-[#4A235A]/12 hover:bg-[#F3EFE6]"
                        : "bg-white/60 text-[#9A8EA3] border border-[#4A235A]/8"
                    }`}
                  >
                    {!unlocked && <Lock className="w-3 h-3 shrink-0" />}
                    <span>{studio.shortTitle}</span>
                  </button>
                );
              })}
            </div>

            {activeView === "abaya" && (
              <AbayaStudio
                currency={currency}
                brandName={brandName}
                brandLogo={brandLogo}
                isTrial={isTrial}
                onUpgradeRequest={handleResetActivation}
                onBrandNameChange={handleBrandNameChange}
                onNotify={(msg) => setToastMessage(msg)}
                onActionComplete={incrementActions}
                onSavePricing={handleSavePricing}
              />
            )}
            {activeView === "perfume" && (
              <PerfumeStudio
                currency={currency}
                brandName={brandName}
                brandLogo={brandLogo}
                isTrial={isTrial}
                onUpgradeRequest={handleResetActivation}
                onBrandNameChange={handleBrandNameChange}
                onNotify={(msg) => setToastMessage(msg)}
                onActionComplete={incrementActions}
                onSavePricing={handleSavePricing}
              />
            )}
            {activeView === "hospitality" && (
              <HospitalityStudio
                currency={currency}
                brandName={brandName}
                brandLogo={brandLogo}
                isTrial={isTrial}
                onUpgradeRequest={handleResetActivation}
                onBrandNameChange={handleBrandNameChange}
                onNotify={(msg) => setToastMessage(msg)}
                onActionComplete={incrementActions}
                onSavePricing={handleSavePricing}
              />
            )}
            {activeView === "sweets" && (
              <SweetsStudio
                currency={currency}
                brandName={brandName}
                brandLogo={brandLogo}
                isTrial={isTrial}
                onUpgradeRequest={handleResetActivation}
                onBrandNameChange={handleBrandNameChange}
                onNotify={(msg) => setToastMessage(msg)}
                onActionComplete={incrementActions}
                onSavePricing={handleSavePricing}
              />
            )}
            {activeView === "tailoring" && (
              <TailoringStudio
                currency={currency}
                brandName={brandName}
                brandLogo={brandLogo}
                isTrial={isTrial}
                onUpgradeRequest={handleResetActivation}
                onBrandNameChange={handleBrandNameChange}
                onNotify={(msg) => setToastMessage(msg)}
                onActionComplete={incrementActions}
                onSavePricing={handleSavePricing}
              />
            )}
            {activeView === "handmade" && (
              <HandmadeStudio
                currency={currency}
                brandName={brandName}
                brandLogo={brandLogo}
                isTrial={isTrial}
                onUpgradeRequest={handleResetActivation}
                onBrandNameChange={handleBrandNameChange}
                onNotify={(msg) => setToastMessage(msg)}
                onActionComplete={incrementActions}
                onSavePricing={handleSavePricing}
              />
            )}
          </section>
        )}
      </main>

      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-xs text-[#7D7086] border-t border-[#4A235A]/8">
        رِفقة التاجرة · رفيقتك الذكية لإدارة وتسعير مشاريع العبايات، العطور، الضيافة، الحلويات، التفصيل، والأعمال اليدوية في الوطن العربي
      </footer>

      <QuickLaunchWizard
        isOpen={quickLaunchOpen}
        onClose={() => setQuickLaunchOpen(false)}
        currency={currency}
        allowedSpecialties={allowedSpecialties}
        initialBrandName={brandName}
        isTrial={isTrial}
        onUpgradeRequest={handleResetActivation}
        onBrandNameChange={handleBrandNameChange}
        onActionComplete={incrementActions}
        onFinishLaunch={({ brandName: nextBrand, productName }) => {
          handleBrandNameChange(nextBrand);
          incrementActions();
          setQuickLaunchOpen(false);
          setStoryModal({ isOpen: true, productLabel: productName });
        }}
        onNotify={(msg) => setToastMessage(msg)}
      />

      <StoryShareModal
        isOpen={storyModal.isOpen}
        onClose={() => setStoryModal({ isOpen: false })}
        initialBrandName={brandName}
        brandLogo={brandLogo}
        productLabel={storyModal.productLabel}
        onBrandNameChange={handleBrandNameChange}
        onNotify={(msg) => setToastMessage(msg)}
      />

      {brandModalOpen && (
        <BrandIdentityModal
          isOpen={brandModalOpen}
          onClose={() => setBrandModalOpen(false)}
          brandName={brandName}
          brandLogo={brandLogo}
          onSaveIdentity={handleSaveBrandIdentity}
        />
      )}

      <OfflineIndicator />

      {/* Copy & Notification Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#4A235A] text-white px-5 py-3 rounded-2xl shadow-[0_10px_30px_rgba(74,35,90,0.28)] border border-[#C5A059]/40 flex items-center gap-2 text-xs sm:text-sm font-medium whitespace-nowrap"
        >
          <CheckCircle2 className="w-4 h-4 text-[#C5A059] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
