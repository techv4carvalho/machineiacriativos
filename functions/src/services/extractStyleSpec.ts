import { onCall, HttpsError } from "firebase-functions/v2/https";
import { GoogleGenerativeAI } from "@google/generative-ai";
import * as logger from "firebase-functions/logger";
import { STYLE_SPEC_SYSTEM_PROMPT } from "../prompts/promptsStyleSpec";

export const extractStyleSpec = onCall({
  region: "southamerica-east1",
  timeoutSeconds: 300,
  memory: "256MiB",
  invoker: "public",
  secrets: ["GEMINI_SECRET_API"],
  cors: true,
}, async (request) => {
  // 1. Autenticação
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Você precisa estar logado para gerar a legenda.");
  }

  const { prompts, styleName } = request.data;
  
  if (!prompts || !Array.isArray(prompts) || prompts.length === 0) {
    throw new HttpsError("invalid-argument", "Lista de prompts inválida ou vazia.");
  }

  try {
    const apiKey = process.env.GEMINI_SECRET_API;
    if (!apiKey) {
      throw new HttpsError("internal", "Configuração de API Key ausente no servidor.");
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });

    const userPrompt = `Extraia o Style-Spec condensado (apenas em inglês) a partir dos seguintes prompts originais:\n\n${prompts.map((p, i) => `Prompt ${i+1}: ${p}`).join('\n')}`;

    const result = await model.generateContent([
      { text: STYLE_SPEC_SYSTEM_PROMPT },
      { text: userPrompt }
    ]);
    
    const response = await result.response;
    const styleSpec = response.text().trim();

    return { success: true, styleSpec, styleName };
  } catch (error: any) {
    logger.error("Erro na extração de style-spec:", error);
    throw new HttpsError("internal", "Erro ao comunicar com a API do Gemini.", error.message);
  }
});
