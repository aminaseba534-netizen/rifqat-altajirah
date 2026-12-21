import { createClient } from "@supabase/supabase-js";
import type { SubscriptionTierType } from "../types";

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://agybiwypdejnmwdhpiqr.supabase.co/rest/v1/";

const SUPABASE_BASE_URL = SUPABASE_URL.replace(/\/rest\/v1\/?$/i, "").replace(
  /\/+$/,
  ""
);

const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_qyl_nZHND4gL3aLpHWQaBw_NsMVUYOT";

export const supabase = createClient(SUPABASE_BASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

export const STORAGE_KEY_DEVICE_ID = "rifqat_device_id";
export const STORAGE_KEY_ACTIVATION_STATUS = "rifqat_activation_status";
export const STORAGE_KEY_TIER_TYPE = "rifqat_tier_type";

function generateUuidV4(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"));
    return [
      hex.slice(0, 4).join(""),
      hex.slice(4, 6).join(""),
      hex.slice(6, 8).join(""),
      hex.slice(8, 10).join(""),
      hex.slice(10, 16).join(""),
    ].join("-");
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(STORAGE_KEY_DEVICE_ID);
    if (existing && existing.trim().length >= 8) {
      return existing.trim();
    }
    const freshId = generateUuidV4();
    localStorage.setItem(STORAGE_KEY_DEVICE_ID, freshId);
    return freshId;
  } catch {
    return generateUuidV4();
  }
}

export interface VerifyActivationResponse {
  success: boolean;
  tier_type?: string;
  message?: string;
  error?: string;
}

export function normalizeTierType(
  rawTier?: unknown
): SubscriptionTierType | null {
  if (typeof rawTier !== "string") return null;
  const cleaned = rawTier.trim().toLowerCase();
  if (
    cleaned === "all" ||
    cleaned === "abaya" ||
    cleaned === "perfume" ||
    cleaned === "events" ||
    cleaned === "sweets" ||
    cleaned === "tailoring" ||
    cleaned === "handmade"
  ) {
    return cleaned;
  }
  return null;
}

export async function verifyAndActivateCode(
  inputCode: string,
  clientDeviceId: string
): Promise<{
  success: boolean;
  tierType?: SubscriptionTierType;
  message: string;
}> {
  const { data, error } = await supabase.rpc("verify_and_activate_code", {
    input_code: inputCode.trim(),
    client_device_id: clientDeviceId,
  });

  if (error) {
    return {
      success: false,
      message:
        error.message ||
        "تعذر الاتصال بخادم التفعيل حالياً. يرجى المحاولة مرة أخرى.",
    };
  }

  const rawPayload = (Array.isArray(data) ? data[0] : data) as
    | VerifyActivationResponse
    | null
    | undefined;

  if (!rawPayload || rawPayload.success !== true) {
    return {
      success: false,
      message:
        rawPayload?.message ||
        rawPayload?.error ||
        "كود التفعيل غير صحيح أو غير متاح لهذا الجهاز.",
    };
  }

  const tierType = normalizeTierType(rawPayload.tier_type);
  if (!tierType) {
    return {
      success: false,
      message: "تم التحقق من الكود ولكن نوع الباقة غير معروف.",
    };
  }

  return {
    success: true,
    tierType,
    message: rawPayload.message || "تم تفعيل اشتراككِ بنجاح.",
  };
}
