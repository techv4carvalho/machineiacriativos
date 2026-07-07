import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { productSpecPrompt } from "../prompts/promptsSpecProduct";
import { parseAIJSONResponse } from "../utils/jsonUtils";

export const analyzeProductImage = onCall(
  {
    secrets: ["OPENAI_SECRET_V2"],
    region: "southamerica-east1",
    memory: "256MiB",
    timeoutSeconds: 120,
    cors: true,
  },
  async (request) => {
    try {
      const { imageBase64, mimeType, productName } = request.data;

      if (!imageBase64) {
        throw new HttpsError("invalid-argument", "A imagem base64 é obrigatória.");
      }

      const apiKey = process.env.OPENAI_SECRET_V2;
      if (!apiKey) {
        throw new HttpsError("internal", "OPENAI_SECRET_V2 não configurada.");
      }

      logger.info(`Analisando imagem do produto: ${productName || "Sem Nome"}`);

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
              content: productSpecPrompt 
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `Analise as características visuais deste produto. Nome informado pelo usuário: ${productName || "Desconhecido"}. Lembre-se: IGNORE O BACKGROUND DA IMAGEM.`
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:${mimeType || "image/jpeg"};base64,${imageBase64}`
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
        throw new HttpsError("internal", "Erro na API da OpenAI ao analisar a imagem.");
      }

      const resJson = await response.json();
      const rawText = resJson.choices?.[0]?.message?.content || "{}";
      
      const parsedSpec = parseAIJSONResponse(rawText);

      return {
        success: true,
        spec: parsedSpec
      };
    } catch (error: any) {
      logger.error("Erro na analyzeProductImage:", error);
      throw new HttpsError("internal", error.message || "Erro desconhecido ao analisar o produto.");
    }
  }
);
