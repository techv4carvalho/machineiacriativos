import { onCall, HttpsError } from "firebase-functions/v2/https";
import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { buildFullCalendarPrompt } from "../prompts/promptsCalendar";
import { parseAIJSONResponse } from "../utils/jsonUtils";
import { BriefingData } from "../types";

export const generateCalendarContent = onCall({
  region: "southamerica-east1",
  timeoutSeconds: 540,
  memory: "512MiB",
  invoker: "public",
  maxInstances: 10,
  secrets: ["GEMINI_SECRET_API", "OPENAI_SECRET_V2"],
}, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Você precisa estar logado para gerar o calendário.");
  }

  const { context } = request.data;
  if (!context || !context.brand || !context.campaign) {
    throw new HttpsError("invalid-argument", "Contexto de briefing não fornecido.");
  }

  const briefingData: BriefingData = {
    brandSpecialty: context.brand.brandSpecialty,
    brandNiche: context.brand.brandNiche,
    idealCustomerProfile: context.brand.idealCustomerProfile,
    brandPositioning: context.brand.brandPositioning,
    brandDifferentiator: context.brand.brandDifferentiator,
    campaignFocus: context.campaign.campaignFocus,
    strategicObjective: context.campaign.strategicObjective,
    toneOfVoice: context.campaign.toneOfVoice,
    selectedThemes: context.campaign.selectedContentThemes,
  };

  const aiModel = context.campaign.aiModel || "gemini-3.5-flash";
  const postsCount = context.campaign.contentQuantity || 5;
  const prompt = buildFullCalendarPrompt(briefingData, postsCount);

  let jsonData: any = {};

  try {
    if (aiModel === "openai-4.5") {
      const apiKey = process.env.OPENAI_SECRET_V2;
      if (!apiKey) throw new Error("OPENAI_SECRET_V2 não configurado.");

      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4o",
          messages: [
            { role: "system", content: "Você é um Copywriter de Elite e Estrategista de Conteúdo Sênior. Sua escrita é magnética, persuasiva, de altíssima Gerar Conversão e utiliza storytelling premium. Responda ESTRITAMENTE em formato JSON." },
            { role: "user", content: prompt }
          ],
          response_format: { type: "json_object" }
        })
      });
      
      const resJson = await response.json();
      const rawText = resJson.choices?.[0]?.message?.content || "{}";
      jsonData = parseAIJSONResponse(rawText);
    } else {
      const GEMINI_SECRET_API = process.env.GEMINI_SECRET_API;
      if (!GEMINI_SECRET_API) throw new Error("GEMINI_SECRET_API não configurado.");
      
      const genAI = new GoogleGenerativeAI(GEMINI_SECRET_API);
      const model = genAI.getGenerativeModel({ 
        model: "gemini-3.5-flash", 
        generationConfig: { 
          responseMimeType: "application/json",
          responseSchema: {
            type: SchemaType.OBJECT,
            properties: {
              fullCalendar: {
                type: SchemaType.ARRAY,
                items: {
                  type: SchemaType.OBJECT,
                  properties: {
                    day: { type: SchemaType.STRING },
                    theme: { type: SchemaType.STRING },
                    postTitle: { type: SchemaType.STRING },
                    postContent: {
                      type: SchemaType.OBJECT,
                      properties: {
                        formato: { 
                          type: SchemaType.STRING,
                          format: "enum",
                          enum: ["POST ÚNICO", "CARROSSEL"],
                          description: "Formato do post. Use apenas um destes exatos: POST ÚNICO, CARROSSEL"
                        },
                        estrutura: { type: SchemaType.STRING },
                        legenda: { type: SchemaType.STRING }
                      },
                      required: ["formato", "estrutura", "legenda"]
                    },
                    cta: { type: SchemaType.STRING },
                    hashtags: {
                      type: SchemaType.ARRAY,
                      items: { type: SchemaType.STRING }
                    }
                  },
                  required: ["day", "theme", "postTitle", "postContent", "cta", "hashtags"]
                }
              }
            },
            required: ["fullCalendar"]
          }
        } 
      });

      const result = await model.generateContent(prompt);
      const rawText = result.response.text();
      jsonData = parseAIJSONResponse(rawText);
    }

    if (!jsonData.fullCalendar || !Array.isArray(jsonData.fullCalendar)) {
        throw new Error("Formato de resposta inválido retornado pela IA.");
    }

    return { success: true, fullCalendar: jsonData.fullCalendar };

  } catch (error: any) {
    console.error("Erro ao gerar calendário via IA:", error);
    throw new HttpsError("internal", "Erro ao gerar calendário: " + error.message);
  }
});
