import { onCall, HttpsError } from "firebase-functions/v2/https";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildThemesPrompt } from "../prompts/promptsCalendar";
import { parseAIJSONResponse } from "../utils/jsonUtils";
import { BriefingData } from "../types";

export const generateThemesContent = onCall({
  region: "southamerica-east1",
  timeoutSeconds: 540,
  memory: "512MiB",
  invoker: "public",
  maxInstances: 10,
  secrets: ["GEMINI_SECRET_API", "OPENAI_SECRET_V2"],
}, async (request) => {
  // 1. Autenticação
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Você precisa estar logado para gerar temas.");
  }

  const context = request.data.context;
  if (!context || !context.brand || !context.campaign) {
    throw new HttpsError("invalid-argument", "Contexto de briefing não fornecido.");
  }

  // 2. Montar Briefing Data mapeando o payload do front
  const briefingData: BriefingData = {
    brandSpecialty: context.brand.brandSpecialty,
    brandNiche: context.brand.brandNiche,
    idealCustomerProfile: context.brand.idealCustomerProfile,
    campaignFocus: context.campaign.campaignFocus,
    brandPositioning: context.brand.brandPositioning,
    strategicObjective: context.campaign.strategicObjective,
    dnaDiferencial: context.brand.brandDifferentiator,
  };

  const aiModel = context.campaign.aiModel || "gemini-3.5-flash";
  const prompt = buildThemesPrompt(briefingData);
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
          model: "gpt-4o", // Usa o gpt-4o para textos rápidos
          messages: [
            { role: "system", content: "Você é um estrategista de conteúdo sênior. Responda ESTRITAMENTE em formato JSON." },
            { role: "user", content: prompt }
          ],
          response_format: { type: "json_object" }
        })
      });
      
      const resJson = await response.json();
      const rawText = resJson.choices?.[0]?.message?.content || "{}";
      jsonData = parseAIJSONResponse(rawText);
    } else {
      // Gemini Default
      const GEMINI_SECRET_API = process.env.GEMINI_SECRET_API;
      if (!GEMINI_SECRET_API) throw new Error("GEMINI_SECRET_API não configurado.");
      
      const genAI = new GoogleGenerativeAI(GEMINI_SECRET_API);
      const model = genAI.getGenerativeModel({ 
        model: "gemini-3.5-flash", 
        generationConfig: { responseMimeType: "application/json" } 
      });

      const result = await model.generateContent(prompt);
      const rawText = result.response.text();
      jsonData = parseAIJSONResponse(rawText);
    }

    if (!jsonData.themes || !Array.isArray(jsonData.themes)) {
        throw new Error("Formato de resposta inválido retornado pela IA.");
    }

    return { success: true, themes: jsonData.themes };

  } catch (error: any) {
    console.error("Erro ao gerar temas via IA:", error);
    throw new HttpsError("internal", "Erro ao gerar temas: " + error.message);
  }
});
