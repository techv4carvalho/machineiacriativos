import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { logoSpecPrompt } from "../prompts/promptsSpecLogo";
import { parseAIJSONResponse } from "../utils/jsonUtils";

export const analyzeLogoImage = onCall(
  {
    secrets: ["OPENAI_SECRET_V2"],
    region: "southamerica-east1",
    memory: "256MiB",
    timeoutSeconds: 120,
    cors: true,
  },
  async (request) => {
    try {
      const { imageBase64, mimeType } = request.data;

      if (!imageBase64) {
        throw new HttpsError("invalid-argument", "A imagem base64 é obrigatória.");
      }

      const apiKey = process.env.OPENAI_SECRET_V2;
      if (!apiKey) {
        throw new HttpsError("internal", "OPENAI_SECRET_V2 não configurada.");
      }

      logger.info(`Analisando imagem de logotipo.`);

      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4o",
          messages: [
            { 
              role: "system", 
              content: logoSpecPrompt 
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `Analise as características visuais deste logotipo. Extraia símbolos, cores dominantes, tipo de tipografia e layout.`
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:${mimeType || "image/webp"};base64,${imageBase64}`
                  }
                }
              ]
            }
          ],
          response_format: { type: "json_object" }
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        logger.error("OpenAI API Error:", errText);
        throw new HttpsError("internal", "Erro na API da OpenAI ao analisar o logo.");
      }

      const resJson = await response.json();
      const rawText = resJson.choices?.[0]?.message?.content || "{}";
      
      const parsedSpec = parseAIJSONResponse(rawText);

      return {
        success: true,
        spec: parsedSpec
      };
    } catch (error: any) {
      logger.error("Erro na analyzeLogoImage:", error);
      throw new HttpsError("internal", error.message || "Erro desconhecido ao analisar o logo.");
    }
  }
);
