export type CurrencyCode =
  | "SAR"
  | "AED"
  | "KWD"
  | "QAR"
  | "BHD"
  | "OMR"
  | "DZD"
  | "MAD"
  | "TND"
  | "LYD"
  | "JOD"
  | "EGP"
  | "IQD"
  | "SYP"
  | "USD";

export type StudioId =
  | "abaya"
  | "perfume"
  | "hospitality"
  | "sweets"
  | "tailoring"
  | "handmade";

export type SubscriptionTierType =
  | "all"
  | "abaya"
  | "perfume"
  | "events"
  | "sweets"
  | "tailoring"
  | "handmade";

export type AccessTier = "none" | "trial" | SubscriptionTierType;

export interface CurrencyMeta {
  code: CurrencyCode;
  label: string;
  symbol: string;
  decimals: number;
  group: "gulf" | "maghreb" | "levant_egypt";
  optionText?: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  // المجموعة الأولى: دول الخليج العربي
  SAR: {
    code: "SAR",
    label: "ريال سعودي",
    symbol: "ر.س",
    decimals: 2,
    group: "gulf",
  },
  AED: {
    code: "AED",
    label: "درهم إماراتي",
    symbol: "د.إ",
    decimals: 2,
    group: "gulf",
  },
  KWD: {
    code: "KWD",
    label: "دينار كويتي",
    symbol: "د.ك",
    decimals: 3,
    group: "gulf",
  },
  QAR: {
    code: "QAR",
    label: "ريال قطري",
    symbol: "ر.ق",
    decimals: 2,
    group: "gulf",
  },
  BHD: {
    code: "BHD",
    label: "دينار بحريني",
    symbol: "د.ب",
    decimals: 3,
    group: "gulf",
  },
  OMR: {
    code: "OMR",
    label: "ريال عُماني",
    symbol: "ر.ع",
    decimals: 3,
    group: "gulf",
  },
  // المجموعة الثانية: المغرب العربي
  DZD: {
    code: "DZD",
    label: "دينار جزائري",
    symbol: "د.ج",
    decimals: 2,
    group: "maghreb",
  },
  MAD: {
    code: "MAD",
    label: "درهم مغربي",
    symbol: "د.م",
    decimals: 2,
    group: "maghreb",
  },
  TND: {
    code: "TND",
    label: "دينار تونسي",
    symbol: "د.ت",
    decimals: 3,
    group: "maghreb",
  },
  LYD: {
    code: "LYD",
    label: "دينار ليبي",
    symbol: "د.ل",
    decimals: 3,
    group: "maghreb",
  },
  // المجموعة الثالثة: المشرق العربي ومصر
  JOD: {
    code: "JOD",
    label: "دينار أردني",
    symbol: "د.أ",
    decimals: 3,
    group: "levant_egypt",
  },
  EGP: {
    code: "EGP",
    label: "جنيه مصري",
    symbol: "ج.م",
    decimals: 2,
    group: "levant_egypt",
  },
  IQD: {
    code: "IQD",
    label: "دينار عراقي",
    symbol: "د.ع",
    decimals: 0,
    group: "levant_egypt",
  },
  SYP: {
    code: "SYP",
    label: "ليرة سورية",
    symbol: "ل.س",
    decimals: 0,
    group: "levant_egypt",
  },
  USD: {
    code: "USD",
    label: "دولار أمريكي",
    symbol: "$",
    decimals: 2,
    group: "levant_egypt",
    optionText: "دولار أمريكي (USD) - للتجارة الدولية",
  },
};

export const CURRENCY_GROUPS: {
  id: CurrencyMeta["group"];
  label: string;
  codes: CurrencyCode[];
}[] = [
  {
    id: "gulf",
    label: "دول الخليج العربي",
    codes: ["SAR", "AED", "KWD", "QAR", "BHD", "OMR"],
  },
  {
    id: "maghreb",
    label: "المغرب العربي",
    codes: ["DZD", "MAD", "TND", "LYD"],
  },
  {
    id: "levant_egypt",
    label: "المشرق العربي ومصر",
    codes: ["JOD", "EGP", "IQD", "SYP", "USD"],
  },
];

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const meta = CURRENCIES[currency];
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = safe.toLocaleString("en-US", {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  });
  return `${formatted} ${meta.symbol}`;
}

export interface AiAbayaResult {
  headline: string;
  description: string;
  socialCaption: string;
}

export interface AiPerfumeResult {
  topNotes: string;
  heartNotes: string;
  baseNotes: string;
  story: string;
  bottleQuote: string;
}

export interface AiHospitalityResult {
  welcomePhrase: string;
  giftCardMessage: string;
  eventTagline: string;
}

export interface AiSweetsResult {
  menuHeadline: string;
  menuDescription: string;
  boxWelcomeQuote: string;
  socialCaption: string;
}

export interface AiTailoringResult {
  offerHeadline: string;
  tailoringOffer: string;
  stylingTips: string;
  socialCaption: string;
}

export interface AiHandmadeResult {
  headline: string;
  productPitch: string;
  giftHighlight: string;
  socialCaption: string;
}

export interface VipPersuasionResult {
  diplomaticReply: string;
  shortDmReply: string;
  keyValuePoint: string;
}

export interface VipCardResult {
  luxuryPhrase: string;
  careOrNotesTitle: string;
  careOrNotesText: string;
  thankYouLine: string;
}

export interface GeniusRadarTimelineItem {
  timing: string;
  phaseTitle: string;
  action: string;
}

export interface GeniusRadarTrendItem {
  title: string;
  detail: string;
}

export interface GeniusRadarResult {
  seasonOverview: string;
  timeline: GeniusRadarTimelineItem[];
  gulfTrends: GeniusRadarTrendItem[];
  proTip: string;
}

export interface GeniusCriticResult {
  honestVerdict: string;
  pricePerception: string;
  weaknesses: string[];
  improvements: string[];
}

export interface GeniusBundleResult {
  bundleTitle: string;
  lowCostAddon: string;
  addonEstimatedCost: number;
  recommendedBundlePrice: number;
  bundlePitch: string;
}

export const STUDIO_IMAGES: Record<StudioId, string> = {
  abaya: "/src/assets/images/studio_abaya_luxury_1797881209542.jpg",
  perfume: "/src/assets/images/studio_perfume_lab_1797881209963.jpg",
  hospitality: "/src/assets/images/studio_hospitality_gulf_1797881208464.jpg",
  sweets: "/src/assets/images/studio_sweets_luxury_1797896845524.jpg",
  tailoring: "/src/assets/images/studio_tailoring_luxury_1797896846272.jpg",
  handmade: "/src/assets/images/studio_handmade_luxury_1797896845758.jpg",
};
