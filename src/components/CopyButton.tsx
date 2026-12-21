import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyButtonProps {
  text: string;
  onCopied?: (label?: string) => void;
  label?: string;
  variant?: "light" | "dark";
}

export function CopyButton({
  text,
  onCopied,
  label = "نسخ النص",
  variant = "light",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopied?.(label);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      onCopied?.(label);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const baseStyles =
    variant === "dark"
      ? "bg-white/10 hover:bg-white/20 text-white border border-white/15"
      : "bg-[#FAF9F6] hover:bg-[#F3EFE6] text-[#4A235A] border border-[#4A235A]/15";

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059] ${baseStyles}`}
      aria-label={label}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-[#C5A059]" />
          <span>تم النسخ</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5 text-[#C5A059]" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
