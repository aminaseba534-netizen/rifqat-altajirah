import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

interface AbayaPayload {
  mode: "abaya";
  brandName?: string;
  pieceType: string;
  fabricName: string;
  embroideryStyle: string;
  occasion: string;
  suggestedPrice: string;
}

interface PerfumePayload {
  mode: "perfume";
  brandName?: string;
  fragranceName: string;
  dominantNotes: string;
  concentrationLabel: string;
  productType: string;
  vibe: string;
}

interface HospitalityPayload {
  mode: "hospitality";
  brandName?: string;
  eventType: string;
  guestsCount: number;
  hospitalityStyle: string;
  dialectRegion: string;
}

type StudioDomainId =
  | "abaya"
  | "perfume"
  | "hospitality"
  | "sweets"
  | "tailoring"
  | "handmade";

interface SweetsPayload {
  mode: "sweets";
  brandName?: string;
  itemName: string;
  flavorProfile: string;
  piecesPerBox: number;
  boxPrice: string;
  piecePrice: string;
}

interface TailoringPayload {
  mode: "tailoring";
  brandName?: string;
  garmentType: string;
  fabricDetails: string;
  craftDetails: string;
  deliveryDays: number;
  suggestedPrice: string;
}

interface HandmadePayload {
  mode: "handmade";
  brandName?: string;
  category: string;
  productName: string;
  materials: string;
  usp: string;
  suggestedPrice: string;
}

interface VipPersuasionPayload {
  mode: "vip_persuasion";
  brandName?: string;
  studioType: StudioDomainId;
  situation: string;
  productName: string;
  qualityDetails: string;
  suggestedPrice: string;
}

interface VipCardPayload {
  mode: "vip_card";
  studioType: StudioDomainId;
  brandName: string;
  productName: string;
  productDetails: string;
}

interface GeniusRadarPayload {
  mode: "genius_radar";
  season: string;
  specialty: StudioDomainId;
}

interface GeniusCriticPayload {
  mode: "genius_critic";
  specialty: StudioDomainId;
  productIdea: string;
  proposedPrice: string;
}

interface GeniusBundlePayload {
  mode: "genius_bundle";
  specialty: StudioDomainId;
  productName: string;
  productDetails: string;
  currencyCode: string;
  baseCost: number;
  basePrice: number;
}

type GeneratePayload =
  | AbayaPayload
  | PerfumePayload
  | HospitalityPayload
  | SweetsPayload
  | TailoringPayload
  | HandmadePayload
  | VipPersuasionPayload
  | VipCardPayload
  | GeniusRadarPayload
  | GeniusCriticPayload
  | GeniusBundlePayload;

function sanitizeText(value: unknown, fallback: string, maxLen = 180): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

async function runGenerationWithRetry(params: {
  input: string;
  systemInstruction: string;
  schema: Record<string, unknown>;
}) {
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: params.input,
        system_instruction: params.systemInstruction,
        generation_config: { thinking_level: "low" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: params.schema,
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        throw new Error("Empty model output");
      }
      return JSON.parse(raw);
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
      }
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/ai/generate", async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: "مفتاح خدمة الذكاء الاصطناعي غير متوفر حالياً. يرجى إعداده في لوحة الإعدادات.",
      });
      return;
    }

    const body = req.body as Partial<GeneratePayload> | undefined;
    if (!body || !body.mode) {
      res.status(400).json({ error: "طلب غير مكتمل: يرجى تحديد القسم المطلوب." });
      return;
    }

    try {
      if (body.mode === "abaya") {
        const brandName = sanitizeText(body.brandName, "");
        const pieceType = sanitizeText(body.pieceType, "عباية سهرة");
        const fabricName = sanitizeText(body.fabricName, "كريب حريري فاخر");
        const embroideryStyle = sanitizeText(body.embroideryStyle, "شك يدوي بخيوط ذهبية ناعمة");
        const occasion = sanitizeText(body.occasion, "المناسبات الراقية والأمسيات");
        const suggestedPrice = sanitizeText(body.suggestedPrice, "");

        const result = await runGenerationWithRetry({
          systemInstruction:
            "أنتِ مستشارة تسويق أزياء خليجية فاخرة تكتبين بأسلوب عصري ناعم وراقٍ يجمع بين الفخامة الشبابية وذوق بنات الخليج. لا تستخدمي إيموجي مبالغ فيها ولا حشو مبتذل. التزمي باللغة العربية الفصحى السلسة مع لمسة خليجية أنيقة.",
          input: `اكتبي وصفاً تسويقياً فاخراً للقطعة التالية:
${brandName ? `- اسم المتجر / البراند: ${brandName} (اذكري اسم المتجر بأسلوب راقٍ داخل الوصف أو الكابشن)` : ""}
- نوع القطعة: ${pieceType}
- نوع القماش: ${fabricName}
- تفاصيل الخياطة والتطريز: ${embroideryStyle}
- المناسبة المقترحة: ${occasion}
${suggestedPrice ? `- السعر المقترح للعرض: ${suggestedPrice}` : ""}

أرجعي النتيجة بصيغة JSON مطابقة للمخطط المطلوب: عنواناً جذاباً قصيراً، ووصفاً تسويقياً متكاملاً للمتجر (3 إلى 4 جمل تبرز الخامة والقصة والإحساس)، وتعليقاً سريعاً مناسباً لمنشور إنستغرام وتيك توك.`,
          schema: {
            type: "object",
            properties: {
              headline: { type: "string" },
              description: { type: "string" },
              socialCaption: { type: "string" },
            },
            required: ["headline", "description", "socialCaption"],
          },
        });

        res.json({ mode: "abaya", data: result });
        return;
      }

      if (body.mode === "perfume") {
        const brandName = sanitizeText(body.brandName, "");
        const fragranceName = sanitizeText(body.fragranceName, "مسك الفجر");
        const dominantNotes = sanitizeText(body.dominantNotes, "العود، اللافندر، الفانيليا، العنبر");
        const concentrationLabel = sanitizeText(body.concentrationLabel, "أو دو بارفان");
        const productType = sanitizeText(body.productType, "عطر فاخر");
        const vibe = sanitizeText(body.vibe, "فخامة هادئة دافئة");

        const result = await runGenerationWithRetry({
          systemInstruction:
            "أنتِ خبيرة عطور وبخور خليجية تصممين القصص العطرية لدار عطور نسائية عصرية. أسلوبك شاعري راقٍ، قصير، ومترف بعيد عن المبالغات.",
          input: `صممي القصة العطرية الكاملة وعبارة للطباعة على الزجاجة للمنتج التالي:
${brandName ? `- اسم الدار / المتجر: ${brandName} (ادمجي اسم الدار بأسلوب شاعري أنيق في القصة العطرية)` : ""}
- اسم التركيبة: ${fragranceName}
- نوع المنتج: ${productType} (${concentrationLabel})
- المكونات والنوتات الأساسية: ${dominantNotes}
- الطابع العام: ${vibe}

أرجعي النتيجة بصيغة JSON تحتوي على:
- topNotes: الافتتاحية العطرية (جملة أو مكونات متناغمة)
- heartNotes: قلب العطر
- baseNotes: قاعدة العطر
- story: القصة العطرية الكاملة في 3 جمل أنيقة
- bottleQuote: عبارة قصيرة شاعرية (4 إلى 7 كلمات) مناسبة للطباعة أو الحفر على زجاجة العطر.`,
          schema: {
            type: "object",
            properties: {
              topNotes: { type: "string" },
              heartNotes: { type: "string" },
              baseNotes: { type: "string" },
              story: { type: "string" },
              bottleQuote: { type: "string" },
            },
            required: ["topNotes", "heartNotes", "baseNotes", "story", "bottleQuote"],
          },
        });

        res.json({ mode: "perfume", data: result });
        return;
      }

      if (body.mode === "hospitality") {
        const brandName = sanitizeText(body.brandName, "");
        const eventType = sanitizeText(body.eventType, "استقبال ضيوف ومناسبة خاصة");
        const guestsCount = typeof body.guestsCount === "number" && body.guestsCount > 0 ? body.guestsCount : 40;
        const hospitalityStyle = sanitizeText(body.hospitalityStyle, "قهوة عربية وحلويات وتوزيعات فاخرة");
        const dialectRegion = sanitizeText(body.dialectRegion, "خليجية راقية");

        const result = await runGenerationWithRetry({
          systemInstruction:
            "أنتِ منسقة ضيافة خليجية محترفة تكتبين عبارات ترحيبية وبطاقات هدايا وتوزيعات بلهجة خليجية راقية ودافئة تناسب الذوق الشبابي الفاخر.",
          input: `اكتبي محتوى الضيافة التالي للمناسبة:
${brandName ? `- اسم براند الضيافة: ${brandName} (اذكريه بأناقة في بطاقة الهدية أو العبارة)` : ""}
- نوع المناسبة: ${eventType}
- عدد الضيوف: ${guestsCount} ضيف
- تفاصيل الضيافة: ${hospitalityStyle}
- الأسلوب اللغوي: لهجة ${dialectRegion} مهذبة وراقية

أرجعي النتيجة بصيغة JSON تحتوي على:
- welcomePhrase: عبارة ترحيبية دافئة توضع على مدخل الضيافة أو لوحة الترحيب
- giftCardMessage: عبارة أنيقة لبطاقة الإهداء المرفقة مع التوزيعات
- eventTagline: عبارة مختصرة (3 إلى 6 كلمات) لطباعتها على ملصقات العلب أو الفناجين.`,
          schema: {
            type: "object",
            properties: {
              welcomePhrase: { type: "string" },
              giftCardMessage: { type: "string" },
              eventTagline: { type: "string" },
            },
            required: ["welcomePhrase", "giftCardMessage", "eventTagline"],
          },
        });

        res.json({ mode: "hospitality", data: result });
        return;
      }

      if (body.mode === "sweets") {
        const brandName = sanitizeText(body.brandName, "");
        const itemName = sanitizeText(body.itemName, "تشكيلة حلويات منزلية فاخرة");
        const flavorProfile = sanitizeText(
          body.flavorProfile,
          "كراميل مملح، شوكولاتة بلجيكية، وفستق محمص"
        );
        const piecesPerBox =
          typeof body.piecesPerBox === "number" && body.piecesPerBox > 0
            ? body.piecesPerBox
            : 12;
        const boxPrice = sanitizeText(body.boxPrice, "");
        const piecePrice = sanitizeText(body.piecePrice, "");

        const result = await runGenerationWithRetry({
          systemInstruction:
            "أنتِ خبيرة تسويق لمطابخ الحلويات والمخبوزات المنزلية الفاخرة في العالم العربي. أسلوبكِ شهي، دافئ، راقٍ، يصف المذاق والقوام بعناية تجعل الزبونة تشتهي الطلب فوراً بدون مبالغة مبتذلة.",
          input: `اكتبي وصفاً شهياً للمنيو وعبارة ترحيبية لعلبة الحلويات التالية:
${brandName ? `- اسم المطبخ / المتجر: ${brandName} (اذكريه بأناقة داخل المنيو وعبارة العلبة)` : ""}
- اسم الصنف: ${itemName}
- النكهات والمكونات المميزة: ${flavorProfile}
- عدد الحبات في العلبة: ${piecesPerBox} قطعة
${boxPrice ? `- سعر العلبة: ${boxPrice}` : ""}
${piecePrice ? `- سعر الحبة: ${piecePrice}` : ""}

أرجعي النتيجة بصيغة JSON تحتوي على:
- menuHeadline: عنوان شهي وقصير للصنف في المنيو
- menuDescription: وصف شهي ومتكامل لقائمة الطعام وواتساب الأعمال (3 جمل تبرز الطزاجة والمكونات الفاخرة)
- boxWelcomeQuote: عبارة ترحيبية دافئة وأنيقة للطباعة على بطاقة علبة الحلويات
- socialCaption: تعليق جذاب لإنستغرام وسناب شات يشجع على الطلب المسبق.`,
          schema: {
            type: "object",
            properties: {
              menuHeadline: { type: "string" },
              menuDescription: { type: "string" },
              boxWelcomeQuote: { type: "string" },
              socialCaption: { type: "string" },
            },
            required: [
              "menuHeadline",
              "menuDescription",
              "boxWelcomeQuote",
              "socialCaption",
            ],
          },
        });

        res.json({ mode: "sweets", data: result });
        return;
      }

      if (body.mode === "tailoring") {
        const brandName = sanitizeText(body.brandName, "");
        const garmentType = sanitizeText(body.garmentType, "فستان سهرة مفصل حسب الطلب");
        const fabricDetails = sanitizeText(
          body.fabricDetails,
          "تفتة حريري ناعم مع بطانة قطنية مريحة"
        );
        const craftDetails = sanitizeText(
          body.craftDetails,
          "قصّة خصر محددة مع تفاصيل يدوية دقيقة وأزرار مغلفة"
        );
        const deliveryDays =
          typeof body.deliveryDays === "number" && body.deliveryDays > 0
            ? body.deliveryDays
            : 7;
        const suggestedPrice = sanitizeText(body.suggestedPrice, "");

        const result = await runGenerationWithRetry({
          systemInstruction:
            "أنتِ مديرة مشغل خياطة نسائية وتفصيل راقٍ في العالم العربي. تصيغين عروض التفصيل حسب الطلب بأسلوب احترافي أنيق يبرز دقة المقاسات، إتقان الصنعة، ووقت التسليم.",
          input: `صيغي عرض تفصيل جذاب ومقترح تنسيق للموديل التالي:
${brandName ? `- اسم المشغل / الأتيليه: ${brandName} (اذكريه بأناقة في العرض)` : ""}
- نوع القطعة / الموديل: ${garmentType}
- تفاصيل القماش: ${fabricDetails}
- تفاصيل الخياطة والقصّة: ${craftDetails}
- مدة التنفيذ التقريبية: ${deliveryDays} أيام
${suggestedPrice ? `- السعر المعتمد للتفصيل: ${suggestedPrice}` : ""}

أرجعي النتيجة بصيغة JSON:
- offerHeadline: عنوان راقٍ لعرض التفصيل
- tailoringOffer: نص عرض تفصيل متكامل لإرساله للزبونة عبر الواتساب يوضح خطوات أخذ المقاس، دقة الخياطة، ومدة التسليم
- stylingTips: اقتراح أنيق لتنسيق الموديل أو اختيار القماش البديل للمناسبات
- socialCaption: تعليق جذاب لمنشورات المشغل لاستقبال طلبات التفصيل.`,
          schema: {
            type: "object",
            properties: {
              offerHeadline: { type: "string" },
              tailoringOffer: { type: "string" },
              stylingTips: { type: "string" },
              socialCaption: { type: "string" },
            },
            required: [
              "offerHeadline",
              "tailoringOffer",
              "stylingTips",
              "socialCaption",
            ],
          },
        });

        res.json({ mode: "tailoring", data: result });
        return;
      }

      if (body.mode === "handmade") {
        const brandName = sanitizeText(body.brandName, "");
        const category = sanitizeText(body.category, "شموع معطرة وإكسسوارات يدوية");
        const productName = sanitizeText(body.productName, "شمعة صويا فاخرة");
        const materials = sanitizeText(
          body.materials,
          "شمع صويا طبيعي 100% مع زيوت عطرية فرنسية وفتيل قطني"
        );
        const usp = sanitizeText(body.usp, "صناعة يدوية متقنة بكميات محدودة");
        const suggestedPrice = sanitizeText(body.suggestedPrice, "");

        const result = await runGenerationWithRetry({
          systemInstruction:
            "أنتِ مستشارة تسويق متخصصة في المشاريع المنزلية النسائية والمنتجات اليدوية الفاخرة (شموع، إكسسوارات، عناية وتجميل، هدايا). لغتكِ دافئة وعصرية تبرز الحرفية واللمسة الشخصية.",
          input: `اكتبي محتوى تسويقياً متكاملاً للمنتج اليدوي التالي:
${brandName ? `- اسم المتجر / البراند: ${brandName} (ادمجي اسم المتجر بأسلوب لطيف في النص)` : ""}
- تصنيف المشروع: ${category}
- اسم المنتج: ${productName}
- الخامات والمكونات: ${materials}
- نقطة التميز: ${usp}
${suggestedPrice ? `- السعر المقترح: ${suggestedPrice}` : ""}

أرجعي النتيجة بصيغة JSON:
- headline: عنوان تسويقي جذاب وقصير
- productPitch: وصف تسويقي متكامل للمتجر الإلكتروني والواتساب (3 جمل تبرز الحرفية والجودة)
- giftHighlight: جملة أنيقة تصف ملاءمة المنتج للإهداء والتغليف الفاخر
- socialCaption: كابشن عصري لإنستغرام وتيك توك يشجع على الشراء.`,
          schema: {
            type: "object",
            properties: {
              headline: { type: "string" },
              productPitch: { type: "string" },
              giftHighlight: { type: "string" },
              socialCaption: { type: "string" },
            },
            required: [
              "headline",
              "productPitch",
              "giftHighlight",
              "socialCaption",
            ],
          },
        });

        res.json({ mode: "handmade", data: result });
        return;
      }

      if (body.mode === "vip_persuasion") {
        const brandName = sanitizeText(body.brandName, "");
        const studioType = body.studioType || "abaya";
        const situation = sanitizeText(body.situation, "تقول السعر مرتفع");
        const productName = sanitizeText(body.productName, "منتج فاخر");
        const qualityDetails = sanitizeText(body.qualityDetails, "خامات منتقاة بعناية وجودة عالية");
        const suggestedPrice = sanitizeText(body.suggestedPrice, "");

        const domainLabels: Record<StudioDomainId, string> = {
          abaya: "الأزياء والعبايات الراقية",
          perfume: "العطور الفاخرة والبخور",
          hospitality: "الضيافة الفاخرة والمناسبات",
          sweets: "الحلويات والمخبوزات المنزلية الفاخرة",
          tailoring: "الخياطة والتفصيل حسب الطلب",
          handmade: "المشاريع اليدوية والمنتجات النسائية الفاخرة",
        };
        const domainLabel = domainLabels[studioType] || domainLabels.abaya;

        const result = await runGenerationWithRetry({
          systemInstruction:
            "أنتِ خبيرة مبيعات وذوق راقٍ لرائدات الأعمال العربيات في مجال المشاريع الفاخرة. أسلوبك دبلوماسي، واثق، لطيف، يحافظ على قيمة المنتج وهامش الربح دون تقديم تنازلات أو خصومات غير مبررة.",
          input: `تواجه التاجرة الموقف التالي من زبونة في مجال ${domainLabel}:
${brandName ? `- اسم المتجر: ${brandName} (تحدثي بلسان هذا المتجر الراقي عند الاقتضاء)` : ""}
- الموقف: ${situation}
- اسم المنتج: ${productName}
- تفاصيل الجودة والمكونات: ${qualityDetails}
${suggestedPrice ? `- السعر المعروض: ${suggestedPrice}` : ""}

اكتبي رداً احترافياً مقنعاً يحفظ هيبة العلامة التجارية ويبرز القيمة الحقيقية للمنتج دون خصم، بصيغة JSON:
- diplomaticReply: رد ودي مفصل مناسب للواتساب (3 إلى 4 جمل دبلوماسية دافئة)
- shortDmReply: رد مختصر وأنيق لرسائل إنستغرام وتيك توك (جملتان)
- keyValuePoint: نقطة القوة التي تركزين عليها في هذا الموقف (جملة قصيرة).`,
          schema: {
            type: "object",
            properties: {
              diplomaticReply: { type: "string" },
              shortDmReply: { type: "string" },
              keyValuePoint: { type: "string" },
            },
            required: ["diplomaticReply", "shortDmReply", "keyValuePoint"],
          },
        });

        res.json({ mode: "vip_persuasion", data: result });
        return;
      }

      if (body.mode === "vip_card") {
        const studioType = body.studioType || "abaya";
        const brandName = sanitizeText(body.brandName, "دار رِفقة");
        const productName = sanitizeText(body.productName, "إصدار خاص");
        const productDetails = sanitizeText(body.productDetails, "جودة عالية وتفاصيل متقنة");

        const focusTopics: Record<StudioDomainId, string> = {
          abaya: "نصيحة العناية بالقماش والتطريز",
          perfume: "النوتات العطرية ونصيحة الثبات",
          hospitality: "محتوى الضيافة ونصيحة التقديم",
          sweets: "مكونات الحلى وطريقة الحفظ والتقديم الطازج",
          tailoring: "إرشادات العناية بالقطعة المفصلة والكيّ",
          handmade: "تفاصيل الصنع اليدوي ونصيحة الاستخدام أو الحفظ",
        };
        const focusTopic = focusTopics[studioType] || focusTopics.abaya;

        const result = await runGenerationWithRetry({
          systemInstruction:
            "أنتِ مصممة محتوى مطبوعات فاخرة للعلامات التجارية النسائية الراقية. لغتك شاعرية ومختصرة ومناسبة للطباعة على بطاقات الشكر والتغليف الفاخر.",
          input: `صممي محتوى بطاقة التغليف الفاخرة التي تُرفق مع طلب الزبونة:
- اسم المشروع: ${brandName}
- اسم المنتج: ${productName}
- تفاصيل المنتج: ${productDetails}
- محور التفاصيل المطلوبة: ${focusTopic}

أرجعي النتيجة بصيغة JSON:
- luxuryPhrase: عبارة فاخرة قصيرة وملهمة (6 إلى 12 كلمة)
- careOrNotesTitle: عنوان قسم التفاصيل (مثل: العناية بالقطعة، أو هرم العطر، أو إرشادات التقديم)
- careOrNotesText: نص موجز وعملي في سطرين يوضح التفاصيل أو العناية بأسلوب راقٍ
- thankYouLine: جملة شكر ختامية أنيقة باسم المشروع.`,
          schema: {
            type: "object",
            properties: {
              luxuryPhrase: { type: "string" },
              careOrNotesTitle: { type: "string" },
              careOrNotesText: { type: "string" },
              thankYouLine: { type: "string" },
            },
            required: ["luxuryPhrase", "careOrNotesTitle", "careOrNotesText", "thankYouLine"],
          },
        });

        res.json({ mode: "vip_card", data: result });
        return;
      }

      if (body.mode === "genius_radar") {
        const season = sanitizeText(body.season, "رمضان");
        const specialty = body.specialty || "abaya";
        const specialtyLabels: Record<StudioDomainId, string> = {
          abaya: "تصميم وبيع العبايات والأزياء الخليجية",
          perfume: "تركيب وبيع العطور والبخور",
          hospitality: "تنسيق الضيافة والمناسبات",
          sweets: "مطبخ الحلويات والمخبوزات المنزلية الفاخرة",
          tailoring: "مشغل الخياطة والتفصيل حسب الطلب",
          handmade: "المشاريع اليدوية المتنوعة (شموع، إكسسوارات، عناية، هدايا)",
        };
        const trendFocusMap: Record<StudioDomainId, string> = {
          abaya: "ألوان الأقمشة الرائجة، القصات المطلوبة، وتفاصيل التطريز",
          perfume: "النوتات العطرية الأكثر طلباً، خلطات البخور، وأنماط الزجاجات",
          hospitality: "ثيمات الضيافة، ألوان التوزيعات، وتوجهات التقديم",
          sweets: "النكهات الرائجة، تنسيقات علب الهدايا، وأنماط الضيافة الحلوة",
          tailoring: "القصات المطلوبة، الأقمشة الموسمية، وتفاصيل التفصيل الراقية",
          handmade: "الألوان والروائح الرائجة، صيحات الإكسسوارات والهدايا، وتغليف المشاريع المنزلية",
        };
        const specialtyLabel = specialtyLabels[specialty] || specialtyLabels.abaya;
        const trendFocus = trendFocusMap[specialty] || trendFocusMap.abaya;

        const result = await runGenerationWithRetry({
          systemInstruction:
            "أنتِ مديرة استراتيجية ومستشارة مبيعات موسمية متخصصة في السوق الخليجي والعربي. تقدمين خططاً عملية قابلة للتنفيذ فوراً مع رصد دقيق لذوق الخليجيات.",
          input: `ضعي خطة موسمية ذكية لتخصص "${specialtyLabel}" بمناسبة موسم "${season}":

أرجعي النتيجة بصيغة JSON تحتوي على:
- seasonOverview: ملخص سريع لفرصة هذا الموسم في سطرين
- timeline: مصفوفة من 4 مراحل زمنية عكسية بالترتيب (من شراء المواد الخام، إلى التنفيذ والتجربة، ثم التصوير، ثم فتح الطلبات)، كل عنصر يحتوي على timing (مثال: قبل 6 أسابيع)، phaseTitle، و action
- gulfTrends: مصفوفة من 3 ترندات رائجة في الخليج لهذا الموسم في مجال (${trendFocus})، كل عنصر يحتوي على title و detail
- proTip: نصيحة ذهبية أخيرة لمضاعفة المبيعات في هذا الموسم.`,
          schema: {
            type: "object",
            properties: {
              seasonOverview: { type: "string" },
              timeline: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    timing: { type: "string" },
                    phaseTitle: { type: "string" },
                    action: { type: "string" },
                  },
                  required: ["timing", "phaseTitle", "action"],
                },
              },
              gulfTrends: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    detail: { type: "string" },
                  },
                  required: ["title", "detail"],
                },
              },
              proTip: { type: "string" },
            },
            required: ["seasonOverview", "timeline", "gulfTrends", "proTip"],
          },
        });

        res.json({ mode: "genius_radar", data: result });
        return;
      }

      if (body.mode === "genius_critic") {
        const specialty = body.specialty || "abaya";
        const productIdea = sanitizeText(body.productIdea, "منتج فاخر جديد", 350);
        const proposedPrice = sanitizeText(body.proposedPrice, "غير محدد");
        const criticDomains: Record<StudioDomainId, string> = {
          abaya: "العبايات والأزياء",
          perfume: "العطور والبخور",
          hospitality: "الضيافة والمناسبات",
          sweets: "الحلويات والمخبوزات المنزلية",
          tailoring: "الخياطة والتفصيل",
          handmade: "المشاريع اليدوية والمنتجات النسائية",
        };
        const domainName = criticDomains[specialty] || criticDomains.abaya;

        const result = await runGenerationWithRetry({
          systemInstruction:
            "أنتِ زبونة خليجية ذواقة وناقدة محترفة تشتري من البراندات الفاخرة وتدقق في التفاصيل والسعر والجودة. تقدمين نقداً بناءً وصريحاً جداً قبل مرحلة التصنيع لحماية التاجرة من أي خسارة.",
          input: `قيّمي فكرة المنتج التالية في مجال ${domainName} بصراحة واحترافية:
- فكرة المنتج ومواصفاته: ${productIdea}
- السعر المقترح للبيع: ${proposedPrice}

أرجعي التقييم بصيغة JSON:
- honestVerdict: التقييم الصريح من وجهة نظر زبونة خليجية ذواقة (3 جمل مباشرة)
- pricePerception: هل السعر مقنع ومبرر مقارنة بالفكرة أم يحتاج تدعيماً بالقيمة؟
- weaknesses: مصفوفة من 3 نقاط ضعف أو مخاطرة محتملة قبل التصنيع
- improvements: مصفوفة من 3 تحسينات فورية عملية ترفع جاذبية المنتج وتبرر سعره.`,
          schema: {
            type: "object",
            properties: {
              honestVerdict: { type: "string" },
              pricePerception: { type: "string" },
              weaknesses: {
                type: "array",
                items: { type: "string" },
              },
              improvements: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["honestVerdict", "pricePerception", "weaknesses", "improvements"],
          },
        });

        res.json({ mode: "genius_critic", data: result });
        return;
      }

      if (body.mode === "genius_bundle") {
        const specialty = body.specialty || "abaya";
        const productName = sanitizeText(body.productName, "منتج فاخر");
        const productDetails = sanitizeText(body.productDetails, "جودة عالية", 250);
        const currencyCode = sanitizeText(body.currencyCode, "SAR", 10);
        const baseCost =
          typeof body.baseCost === "number" && body.baseCost > 0 ? body.baseCost : 150;
        const basePrice =
          typeof body.basePrice === "number" && body.basePrice > 0 ? body.basePrice : 250;

        const bundleDomains: Record<StudioDomainId, string> = {
          abaya: "العبايات والأزياء",
          perfume: "العطور والبخور",
          hospitality: "الضيافة والمناسبات",
          sweets: "الحلويات والمخبوزات المنزلية",
          tailoring: "الخياطة والتفصيل",
          handmade: "المشاريع اليدوية والمنتجات النسائية",
        };
        const domainName = bundleDomains[specialty] || bundleDomains.abaya;

        const result = await runGenerationWithRetry({
          systemInstruction:
            "أنتِ مهندسة عروض وباقات فاخرة لرائدات الأعمال. تصممين باقات VIP ترفع قيمة السلة الشرائية وصافي الربح بإضافة ذكية منخفضة التكلفة وذات قيمة ملموسة عالية عند الزبونة.",
          input: `صممي باقة VIP لمضاعفة الربح للمنتج التالي في مجال ${domainName}:
- اسم المنتج الأساسي: ${productName}
- تفاصيله: ${productDetails}
- التكلفة الأساسية للوحدة: ${baseCost.toFixed(2)} ${currencyCode}
- سعر البيع الأساسي: ${basePrice.toFixed(2)} ${currencyCode}

أرجعي النتيجة بصيغة JSON:
- bundleTitle: اسم فاخر وجذاب للباقة
- lowCostAddon: وصف الإضافة البسيطة منخفضة التكلفة التي ترفع قيمة الباقة في عين الزبونة
- addonEstimatedCost: رقم تقريبي منطقي لتكلفة هذه الإضافة بالعملة ${currencyCode} (يفضل بين 5% إلى 18% من التكلفة الأساسية)
- recommendedBundlePrice: رقم السعر المقترح للباقة الكاملة بالعملة ${currencyCode} (يجب أن يكون أعلى من السعر الأساسي + تكلفة الإضافة ليرفع صافي الربح بوضوح)
- bundlePitch: نص العرض التسويقي الجاهز للنشر في إنستغرام والواتساب لإقناع الزبونة باقتناء الباقة بدلاً من القطعة المفردة.`,
          schema: {
            type: "object",
            properties: {
              bundleTitle: { type: "string" },
              lowCostAddon: { type: "string" },
              addonEstimatedCost: { type: "number" },
              recommendedBundlePrice: { type: "number" },
              bundlePitch: { type: "string" },
            },
            required: [
              "bundleTitle",
              "lowCostAddon",
              "addonEstimatedCost",
              "recommendedBundlePrice",
              "bundlePitch",
            ],
          },
        });

        res.json({ mode: "genius_bundle", data: result });
        return;
      }

      res.status(400).json({ error: "نوع الطلب غير مدعوم." });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("Gemini API generation failed:", message);

      if (message.includes("403") || message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID")) {
        res.status(403).json({
          error: "تعذر التحقق من مفتاح الذكاء الاصطناعي. يرجى مراجعة الإعدادات.",
        });
        return;
      }

      if (message.includes("429") || message.includes("RESOURCE_EXHAUSTED")) {
        res.status(429).json({
          error: "تم تجاوز الحد المسموح حالياً، يرجى المحاولة بعد قليل.",
        });
        return;
      }

      res.status(502).json({
        error: "حدث خلل مؤقت أثناء توليد النص، يرجى المحاولة مرة أخرى.",
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Rifqat Al-Tajirah server listening on http://localhost:${PORT}`);
  });
}

startServer();
