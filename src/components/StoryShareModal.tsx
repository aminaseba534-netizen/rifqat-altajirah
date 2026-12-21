import { useEffect, useState } from "react";
import { Download, Sparkles, X } from "lucide-react";
import { CopyButton } from "./CopyButton";
import { drawCircularLogoOnCanvas } from "../utils/brandHelpers";

interface StoryShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialBrandName: string;
  brandLogo?: string;
  productLabel?: string;
  onBrandNameChange: (name: string) => void;
  onNotify: (msg: string) => void;
}

const STORY_MAIN_QUOTE =
  "أطلقتُ تسعيرة وتجهيز مجموعتي الجديدة باحترافية عبر منصة رِفقة التاجرة ✨";

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function StoryShareModal({
  isOpen,
  onClose,
  initialBrandName,
  brandLogo,
  productLabel,
  onBrandNameChange,
  onNotify,
}: StoryShareModalProps) {
  const [brandName, setBrandName] = useState(initialBrandName || "دار رِفقة");

  useEffect(() => {
    if (initialBrandName) {
      setBrandName(initialBrandName);
    }
  }, [initialBrandName]);

  if (!isOpen) return null;

  const displayBrand = brandName.trim() || "متجري الخاص";
  const shareText = `${displayBrand}\n${STORY_MAIN_QUOTE}${
    productLabel ? `\n(${productLabel})` : ""
  }`;

  const handleSaveStoryPng = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920; // 9:16 Instagram & Snapchat Story aspect ratio
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Creamy luxury gradient backdrop
    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, "#FAF9F6");
    grad.addColorStop(0.5, "#F4EEE2");
    grad.addColorStop(1, "#EFEAF6");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Soft Plum Top Glow Accent Circle
    ctx.fillStyle = "rgba(74, 35, 90, 0.06)";
    ctx.beginPath();
    ctx.arc(540, 420, 360, 0, Math.PI * 2);
    ctx.fill();

    // Inner White Card Surface
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(88, 220, 904, 1480);

    // Double Champagne Gold Frame
    ctx.strokeStyle = "#C5A059";
    ctx.lineWidth = 5;
    ctx.strokeRect(114, 246, 852, 1428);
    ctx.lineWidth = 2;
    ctx.strokeRect(132, 264, 816, 1392);

    ctx.direction = "rtl";
    ctx.textAlign = "center";

    // Top Kicker
    ctx.fillStyle = "#C5A059";
    ctx.font = '700 34px "Cairo", "Tajawal", sans-serif';
    ctx.fillText("إنجازي اليوم · رِفقة التاجرة", 540, 370);

    // Decorative gold line
    ctx.strokeStyle = "#C5A059";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(430, 412);
    ctx.lineTo(650, 412);
    ctx.stroke();

    let y = 555;
    if (brandLogo) {
      const drawn = await drawCircularLogoOnCanvas(
        ctx,
        brandLogo,
        540,
        525,
        74,
        "#C5A059"
      );
      if (drawn) {
        y = 675;
      }
    }

    // Store / Brand Name
    ctx.fillStyle = "#4A235A";
    ctx.font = '800 64px "Cairo", "Tajawal", sans-serif';
    const brandLines = wrapCanvasText(ctx, displayBrand, 720);
    for (const line of brandLines.slice(0, 2)) {
      ctx.fillText(line, 540, y);
      y += 84;
    }

    // Center Quote Box
    y += 45;
    ctx.fillStyle = "#FAF9F6";
    ctx.fillRect(180, y - 55, 720, 420);
    ctx.strokeStyle = "rgba(197, 160, 89, 0.4)";
    ctx.lineWidth = 2;
    ctx.strokeRect(180, y - 55, 720, 420);

    ctx.fillStyle = "#231928";
    ctx.font = '700 46px "Cairo", "Tajawal", sans-serif';
    const quoteLines = wrapCanvasText(ctx, STORY_MAIN_QUOTE, 640);
    let qy = y + 60;
    for (const line of quoteLines.slice(0, 4)) {
      ctx.fillText(line, 540, qy);
      qy += 78;
    }

    // Product highlight if present
    if (productLabel) {
      ctx.fillStyle = "#6D4C96";
      ctx.font = '600 34px "Tajawal", sans-serif';
      const prodLines = wrapCanvasText(ctx, productLabel, 680);
      let py = 1280;
      for (const line of prodLines.slice(0, 2)) {
        ctx.fillText(line, 540, py);
        py += 52;
      }
    }

    // Bottom signature
    ctx.fillStyle = "#C5A059";
    ctx.font = '700 32px "Cairo", "Tajawal", sans-serif';
    ctx.fillText("Rifqat Al-Tajirah", 540, 1550);

    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = "rifqat-achievement-story.png";
    link.click();
    onNotify("تم حفظ بطاقة الستوري جاهزة للنشر");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="بطاقة إنجازي اليوم"
      className="fixed inset-0 z-50 bg-[#231928]/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="relative bg-[#FAF9F6] rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-[0_24px_60px_rgba(35,25,40,0.3)] border border-[#C5A059]/40 my-auto overflow-hidden space-y-5">
        {/* Soft Golden Celebratory Sparkles */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="animate-gold-float absolute top-8 right-10 text-[#C5A059] text-lg">
            ✦
          </span>
          <span
            className="animate-gold-float absolute top-16 left-12 text-[#C5A059] text-sm"
            style={{ animationDelay: "0.7s" }}
          >
            ✧
          </span>
          <span
            className="animate-gold-float absolute bottom-28 right-14 text-[#C5A059] text-base"
            style={{ animationDelay: "1.3s" }}
          >
            ✦
          </span>
          <span
            className="animate-gold-float absolute bottom-36 left-10 text-[#C5A059] text-lg"
            style={{ animationDelay: "1.9s" }}
          >
            ✧
          </span>
        </div>

        {/* Modal Header */}
        <div className="relative flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#C5A059] inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>مبارك لكِ هذا الإنجاز</span>
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#4A235A]">
              بطاقة إنجازي اليوم
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white border border-[#4A235A]/12 text-[#4A235A] flex items-center justify-center hover:bg-[#F3EFE6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Editable Store Name */}
        <div className="relative">
          <label
            htmlFor="story-brand-input"
            className="block text-xs font-medium text-[#4A3E52] mb-1.5"
          >
            اسم متجركِ الظاهر في البطاقة
          </label>
          <input
            id="story-brand-input"
            type="text"
            value={brandName}
            onChange={(e) => {
              setBrandName(e.target.value);
              onBrandNameChange(e.target.value);
            }}
            placeholder="مثال: دار لولوة"
            className="w-full h-11 px-4 rounded-2xl bg-white border border-[#4A235A]/15 text-sm font-medium text-[#4A235A] focus:outline-none focus:border-[#C5A059]"
          />
        </div>

        {/* 9:16 Vertical Story Card Preview */}
        <div className="relative mx-auto max-w-[270px] aspect-[9/16] rounded-3xl bg-gradient-to-b from-[#FAF9F6] via-[#F5EFE3] to-[#EFEAF6] p-4 shadow-[0_12px_36px_rgba(74,35,90,0.14)] border border-[#C5A059]/45 flex flex-col">
          <div className="flex-1 bg-white rounded-2xl border-2 border-[#C5A059]/70 p-5 flex flex-col items-center justify-between text-center">
            <div className="space-y-2 pt-2 flex flex-col items-center">
              <p className="text-[10px] font-bold text-[#C5A059] tracking-wide">
                إنجازي اليوم · رِفقة التاجرة
              </p>
              <div className="w-10 h-px bg-[#C5A059]/60 mx-auto" />
              {brandLogo && (
                <img
                  src={brandLogo}
                  alt={displayBrand}
                  className="w-14 h-14 rounded-full object-cover border-2 border-[#C5A059] mt-1"
                />
              )}
              <p className="font-display text-lg font-extrabold text-[#4A235A] pt-1">
                {displayBrand}
              </p>
            </div>

            <div className="bg-[#FAF9F6] border border-[#C5A059]/30 rounded-2xl p-4 my-3">
              <p className="font-display text-sm font-bold text-[#231928] leading-relaxed">
                {STORY_MAIN_QUOTE}
              </p>
            </div>

            <div className="space-y-1.5 pb-1">
              {productLabel && (
                <p className="text-[11px] font-medium text-[#6D4C96]">
                  {productLabel}
                </p>
              )}
              <p className="text-[10px] font-bold text-[#C5A059]">
                Rifqat Al-Tajirah
              </p>
            </div>
          </div>
        </div>

        {/* Share / Save Actions */}
        <div className="relative flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleSaveStoryPng}
            className="flex-1 min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#4A235A] hover:bg-[#381845] text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-[#C5A059]" />
            <span>حفظ البطاقة للستوري (PNG)</span>
          </button>

          <CopyButton
            text={shareText}
            onCopied={() => onNotify("تم نسخ عبارة الإنجاز للستوري")}
            label="نسخ العبارة"
          />
        </div>
      </div>
    </div>
  );
}
