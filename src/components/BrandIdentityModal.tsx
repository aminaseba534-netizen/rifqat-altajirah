import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Check, ImagePlus, Store, Trash2, Upload, X } from "lucide-react";
import { compressLogoToBase64 } from "../utils/brandHelpers";

interface BrandIdentityModalProps {
  isOpen: boolean;
  onClose: () => void;
  brandName: string;
  brandLogo: string;
  onSaveIdentity: (nextName: string, nextLogo: string) => void;
}

export function BrandIdentityModal({
  isOpen,
  onClose,
  brandName,
  brandLogo,
  onSaveIdentity,
}: BrandIdentityModalProps) {
  const [nameInput, setNameInput] = useState(brandName);
  const [logoPreview, setLogoPreview] = useState(brandLogo);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setUploadError("يرجى اختيار ملف صورة صالح (PNG أو JPG أو WEBP).");
      return;
    }

    setUploading(true);
    setUploadError("");
    try {
      const base64 = await compressLogoToBase64(file);
      setLogoPreview(base64);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "تعذر معالجة صورة الشعار."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = nameInput.trim() || "دار رِفقة";
    onSaveIdentity(cleanedName, logoPreview);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="إعداد هوية متجري"
      className="fixed inset-0 z-50 bg-[#231928]/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-[#FAF9F6] rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-[0_24px_60px_rgba(35,25,40,0.28)] border border-[#C5A059]/40 my-auto space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#4A235A] text-[#C5A059] flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#C5A059]">
                تخصيص الهوية التجارية
              </p>
              <h2 className="font-display text-xl font-extrabold text-[#4A235A]">
                هوية متجري ✨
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

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Circular Logo Upload & Preview */}
          <div className="bg-white rounded-3xl p-5 border border-[#4A235A]/10 flex flex-col items-center text-center space-y-4">
            <div className="relative">
              {logoPreview ? (
                <img
                  src={logoPreview}
                  alt="معاينة شعار المتجر"
                  className="w-24 h-24 rounded-full object-cover border-2 border-[#C5A059] shadow-[0_6px_20px_rgba(197,160,89,0.2)]"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-[#FAF9F6] border-2 border-dashed border-[#C5A059]/60 flex flex-col items-center justify-center text-[#6B5D73]">
                  <ImagePlus className="w-6 h-6 text-[#C5A059]" />
                  <span className="text-[10px] mt-1">شعار المتجر</span>
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="min-h-[42px] px-4 py-2 rounded-2xl bg-[#F7F1E3] hover:bg-[#EFE5CF] text-[#4A235A] border border-[#C5A059]/35 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>
                  {uploading
                    ? "جارٍ تجهيز الشعار..."
                    : logoPreview
                    ? "تغيير الشعار"
                    : "رفع شعار المتجر من الجهاز"}
                </span>
              </button>

              {logoPreview && (
                <button
                  type="button"
                  onClick={() => setLogoPreview("")}
                  className="min-h-[42px] px-3.5 py-2 rounded-2xl bg-[#FDF2F4] hover:bg-[#F9E3E7] text-[#8F2438] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>إزالة</span>
                </button>
              )}
            </div>

            {uploadError && (
              <p role="alert" className="text-xs text-[#8F2438]">
                {uploadError}
              </p>
            )}
          </div>

          {/* Brand Name Input */}
          <div>
            <label
              htmlFor="brand-identity-name"
              className="block text-xs font-medium text-[#4A3E52] mb-1.5"
            >
              اسم المشروع / البراند
            </label>
            <input
              id="brand-identity-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="مثال: دار لمسة للعبايات، عطور سُلاف"
              className="w-full h-12 px-4 rounded-2xl bg-white border border-[#4A235A]/15 text-sm font-bold text-[#4A235A] focus:outline-none focus:border-[#C5A059]"
            />
            <p className="text-[11px] text-[#6B5D73] mt-1.5">
              سيظهر اسمك وشعارك في الترويسة، وبطاقات التغليف والستوري، وصياغة الذكاء الاصطناعي.
            </p>
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#4A235A] hover:bg-[#381845] text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4 text-[#C5A059]" />
            <span>حفظ هوية المتجر</span>
          </button>
        </form>
      </div>
    </div>
  );
}
