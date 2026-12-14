import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  BILL_EXTRACTION_PROMPT,
  APPLIANCE_ADVISOR_PROMPT,
} from "@/lib/prompts";
import {
  AIExtractionOutputSchema,
  AIAdviceOutputSchema,
} from "@/lib/validators";

function getClient() {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) {
    throw new Error("AI_API_KEY environment variable is not configured.");
  }
  return new GoogleGenerativeAI(apiKey);
}

function getModelName() {
  return process.env.AI_MODEL || "gemini-2.0-flash";
}

function extractJSONFromText(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Model did not return a JSON object.");
  }
  return JSON.parse(text.slice(start, end + 1));
}

function parseDataUrl(dataUrl) {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid image data URL format.");
  }
  return {
    mimeType: match[1],
    data: match[2],
  };
}

/**
 * Call Gemini with automatic 1-time retry if JSON parsing or Zod validation fails.
 */
async function callGeminiJSON({ parts, schema, maxTokens = 900 }) {
  const genAI = getClient();
  const model = genAI.getGenerativeModel({
    model: getModelName(),
    generationConfig: {
      maxOutputTokens: maxTokens,
      temperature: 0.2,
      responseMimeType: "application/json",
    },
  });

  let lastError = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const attemptParts =
        attempt === 0
          ? parts
          : [
              ...parts,
              {
                text: "\nIMPORTANT: Your previous response had invalid JSON. Return ONLY valid JSON matching the requested schema.",
              },
            ];

      const result = await model.generateContent(attemptParts);
      const rawText = result.response.text();
      const parsed = extractJSONFromText(rawText);
      return schema.parse(parsed);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error("AI response validation failed.");
}

/**
 * AI Step 1A: Extract structured bill fields from a compressed bill photo.
 */
export async function extractBillFromImage(imageDataUrl) {
  const { mimeType, data } = parseDataUrl(imageDataUrl);
  return callGeminiJSON({
    parts: [
      { text: BILL_EXTRACTION_PROMPT },
      {
        inlineData: {
          mimeType,
          data,
        },
      },
      { text: "Extract the electricity bill fields from this image as JSON." },
    ],
    schema: AIExtractionOutputSchema,
    maxTokens: 700,
  });
}

/**
 * AI Step 1B: Extract structured bill fields from pasted bill text / SMS / summary.
 */
export async function extractBillFromText(rawText) {
  return callGeminiJSON({
    parts: [
      { text: BILL_EXTRACTION_PROMPT },
      {
        text: `Bill text to extract:\n"""\n${rawText}\n"""`,
      },
    ],
    schema: AIExtractionOutputSchema,
    maxTokens: 700,
  });
}

/**
 * AI Step 2: Generate history-aware slab warning & personalized appliance-usage plan.
 */
export async function generateApplianceAdvice({
  extracted,
  slabInfo,
  meter,
  history,
  preferredLanguage,
  monthlyUnitTarget,
}) {
  const contextPayload = {
    currentBill: {
      billingMonth: extracted.billingMonth,
      unitsConsumed: extracted.unitsConsumed,
      totalAmount: extracted.totalAmount,
      tariffCategory: extracted.tariffCategory,
    },
    slabAnalysis: slabInfo,
    householdProfile: {
      meterLabel: meter.label,
      meterType: meter.meterType,
      provider: meter.provider,
      sanctionedLoadKw: meter.sanctionedLoadKw,
      appliances: meter.appliances,
      monthlyUnitTarget,
      preferredLanguage,
    },
    recentHistory: history.map((b) => ({
      billingMonth: b.billingMonth,
      unitsConsumed: b.unitsConsumed,
      totalAmount: b.totalAmount,
    })),
  };

  return callGeminiJSON({
    parts: [
      { text: APPLIANCE_ADVISOR_PROMPT },
      {
        text: `Analyze this household's electricity context and return the JSON advice plan:\n${JSON.stringify(
          contextPayload,
          null,
          2
        )}`,
      },
    ],
    schema: AIAdviceOutputSchema,
    maxTokens: 1000,
  });
}
