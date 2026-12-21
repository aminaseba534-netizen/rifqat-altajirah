import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-2xl bg-[#4A235A] text-white px-4 py-2.5 text-xs font-medium shadow-[0_8px_24px_rgba(74,35,90,0.3)] border border-[#C5A059]/45"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
      <span>وضع عدم الاتصال — تعمل الحاسبات بالملفات المحفوظة</span>
    </div>
  );
}
