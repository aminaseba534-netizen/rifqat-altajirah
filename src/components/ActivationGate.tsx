import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  KeyRound,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { STUDIO_IMAGES, type AccessTier } from "../types";
import {
  getOrCreateDeviceId,
  verifyAndActivateCode,
} from "../utils/supabaseClient";
import { OfflineIndicator } from "./OfflineIndicator";
import { PWAInstallButton } from "./PWAInstallButton";

interface ActivationGateProps {
  onActivate: (tier: AccessTier) => void;
}

export function ActivationGate({ onActivate }: ActivationGateProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) {
      setError("يرجى إدخال كود التفعيل أو اختيار التجربة المجانية السريعة.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const deviceId = getOrCreateDeviceId();
      const result = await verifyAndActivateCode(trimmed, deviceId);

      if (result.success && result.tierType) {
        onActivate(result.tierType);
        return;
      }

      setError(result.message);
    } catch {
      setError(
        "تعذر التحقق من الكود في الوقت الحالي، يرجى التحقق من اتصالك بالإنترنت والمحاولة مجدداً."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#231928] flex flex-col justify-between px-4 py-8 sm:px-6 lg:px-12">
      <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Editorial Welcome & Activation Form */}
          <div className="lg:col-span-6 space-y-7">
            <div className="space-y-4">
              <p className="text-xs sm:text-sm font-medium text-[#C5A059] tracking-wide">
                منصة رائدات الأعمال في الخليج · حاسبات دقيقة وصياغة تسويقية
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#4A235A] leading-[1.2] text-balance">
                رِفقة التاجرة
              </h1>
              <p className="text-base sm:text-lg text-[#4A3E52] leading-relaxed max-w-xl">
                مساحتك اليومية لحساب تكاليف العبايات، تركيبات العطور والبخور، وتجهيزات الضيافة الخليجية مع صياغة نصوص فاخرة جاهزة للنشر في متجرك وحساباتك.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-[0_8px_36px_rgba(74,35,90,0.06)] border border-[#4A235A]/8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#4A235A]/8 flex items-center justify-center text-[#4A235A] shrink-0">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#4A235A]">
                      بوابة التفعيل الآمنة
                    </h2>
                    <p className="text-xs text-[#6B5D73]">
                      أدخلي كود التفعيل المعتمد لفتح باقتكِ الخاصة على هذا الجهاز
                    </p>
                  </div>
                </div>
                <PWAInstallButton compact={false} />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="activation-code"
                    className="block text-sm font-medium text-[#231928] mb-2"
                  >
                    كود التفعيل
                  </label>
                  <input
                    id="activation-code"
                    type="text"
                    value={code}
                    disabled={loading}
                    onChange={(e) => {
                      setCode(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="أدخلي كود الاشتراك الخاص بكِ"
                    dir="ltr"
                    autoComplete="off"
                    className="w-full h-12 px-4 rounded-2xl bg-[#FAF9F6] border border-[#4A235A]/15 text-center font-display font-bold tracking-widest text-base text-[#4A235A] placeholder:text-[#9A8EA3] placeholder:tracking-normal placeholder:font-normal focus:outline-none focus:border-[#4A235A] focus:ring-2 focus:ring-[#4A235A]/15 transition-all disabled:opacity-60"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="text-xs sm:text-sm text-[#8F2438] bg-[#FDF2F4] border border-[#8F2438]/20 rounded-2xl px-4 py-3 flex items-start gap-2.5 leading-relaxed"
                  >
                    <AlertCircle className="w-4 h-4 text-[#B43C52] shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 min-h-[48px] px-6 py-3 rounded-2xl bg-[#4A235A] hover:bg-[#381845] disabled:opacity-75 text-white font-medium text-sm sm:text-base flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shadow-[0_6px_20px_rgba(74,35,90,0.2)]"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#C5A059]" />
                        <span>جارٍ التحقق وتفعيل الباقة...</span>
                      </>
                    ) : (
                      <>
                        <span>تفعيل والدخول للمنصة</span>
                        <ArrowLeft className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => onActivate("trial")}
                    className="min-h-[48px] px-5 py-3 rounded-2xl bg-[#F7F1E3] hover:bg-[#EFE5CF] disabled:opacity-60 text-[#4A235A] border border-[#C5A059]/35 font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4 text-[#C5A059]" />
                    <span>تجربة مجانية سريعة</span>
                  </button>
                </div>
              </form>

              <div className="pt-4 border-t border-[#4A235A]/8 flex items-center gap-2 text-xs text-[#6B5D73] leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-[#C5A059] shrink-0" />
                <span>
                  يتم التحقق من الكود وربطه بجهازكِ تلقائياً لحماية اشتراككِ. تمنحكِ التجربة المجانية معاينة محدودة للحاسبات فقط.
                </span>
              </div>
            </div>
          </div>

          {/* Editorial Luxury Visual Trio */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4 items-stretch">
            <div className="col-span-2 bg-white rounded-3xl overflow-hidden shadow-[0_8px_32px_rgba(74,35,90,0.06)] border border-[#4A235A]/8 relative aspect-[16/9]">
              {!imgFailed.abaya ? (
                <img
                  src={STUDIO_IMAGES.abaya}
                  alt="استوديو العبايات والأزياء"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImgFailed((prev) => ({ ...prev, abaya: true }))
                  }
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#141414]" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-end p-5 sm:p-6">
                <p className="text-xs text-[#C5A059] font-medium">
                  01 · تسعير دقيق وهدر القماش
                </p>
                <p className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                  استوديو العبايات والأزياء
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl overflow-hidden shadow-[0_8px_32px_rgba(74,35,90,0.06)] border border-[#4A235A]/8 relative aspect-[4/3]">
              {!imgFailed.perfume ? (
                <img
                  src={STUDIO_IMAGES.perfume}
                  alt="مختبر العطور والبخور"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImgFailed((prev) => ({ ...prev, perfume: true }))
                  }
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#6D4C96]" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#2A173B]/85 via-[#2A173B]/25 to-transparent flex flex-col justify-end p-4">
                <p className="text-[11px] text-[#E9D8FD] font-medium">
                  02 · نسب الزيوت والمثبتات
                </p>
                <p className="font-display text-sm sm:text-base font-bold text-white mt-0.5">
                  مختبر العطور والبخور
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl overflow-hidden shadow-[0_8px_32px_rgba(74,35,90,0.06)] border border-[#4A235A]/8 relative aspect-[4/3]">
              {!imgFailed.hospitality ? (
                <img
                  src={STUDIO_IMAGES.hospitality}
                  alt="منسّق الضيافة والمناسبات"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImgFailed((prev) => ({ ...prev, hospitality: true }))
                  }
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#4F6F52]" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E2E20]/85 via-[#1E2E20]/25 to-transparent flex flex-col justify-end p-4">
                <p className="text-[11px] text-[#D7E6D8] font-medium">
                  03 · مقادير الضيوف والتوزيعات
                </p>
                <p className="font-display text-sm sm:text-base font-bold text-white mt-0.5">
                  منسّق الضيافة والمناسبات
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="max-w-6xl w-full mx-auto pt-8 text-center text-xs text-[#7D7086]">
        رِفقة التاجرة · صُممت لتمكين مشاريع الرائدات في المملكة والإمارات والكويت والخليج العربي
      </footer>
      <OfflineIndicator />
    </div>
  );
}
