// functions/src/index.ts
import { onDocumentCreated, onDocumentUpdated } from "firebase-functions/v2/firestore";
import * as logger from "firebase-functions/logger";
import { db } from "./init";

// -- CANVA INTEGRAÇÕES --
export {
  uploadAssetToCanva,
  autofillCanvaTemplate,
} from "./services/canva";

// -- ADMIN INTEGRAÇÕES (V4 Studio | Creative INTERNAL) --
export {
  inviteCollaborator,
  inviteAgency,
  registerMasterAdmin,
  invitePartnerCredential
} from "./services/admin";

import { BriefingData } from "./types";
import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import * as prompts from "./prompts/promptsCalendar";

import { parseAIJSONResponse } from "./utils/jsonUtils";

export { generateImageSocialMedia } from "./services/generateImage";
export { suggestImagePrompts } from "./services/generatePrompts";
export { generateThemesContent } from "./services/generateThemes";
export { generateFeed } from './services/generateFeed';
export { generateCalendarContent } from "./services/generateCalendar";
export { generateBrandPositioning } from "./services/generatePositioning";
export { generateLegend } from "./services/generateLegend";
export { analyzeProductImage } from "./services/analyzeProduct";
export { analyzeLogoImage } from "./services/analyzeLogo";
export { extractStyleSpec } from "./services/extractStyleSpec";
export { regeneratePrompt } from "./services/regeneratePrompt";

export const onDeliveryCreated = onDocumentCreated(
  {
    document: "partners/{partnerId}/deliveries/{deliveryId}",
    database: "v4-data",
    region: "southamerica-east1",
    secrets: ["GEMINI_SECRET_API", "OPENAI_SECRET_V2"],
    timeoutSeconds: 540,
    memory: "512MiB",
    maxInstances: 10,
  },
  async (event) => {
    const snapshot = event.data;
    if (!snapshot) return;

    const deliveryData = snapshot.data();
    const deliveryId = snapshot.id;
    const { calendar } = deliveryData;
    const partnerId = event.params.partnerId;

    const hasCalendar = (Array.isArray(calendar) && calendar.length > 0);
    if (hasCalendar) return;

    try {
      // Buscar briefing do parceiro
      const briefingDoc = await db.collection("partners").doc(partnerId).collection("context").doc("briefing").get();
      if (!briefingDoc.exists) throw new Error("Briefing context not found for this partner");
      // Realiza o merge dos dados base do cliente com as variáveis dinâmicas do projeto (deliveryData)
      // para garantir que selectedThemes, toneOfVoice e campaignFocus sejam passados para a IA
      const fullBriefing = {
        ...briefingDoc.data(),
        ...deliveryData
      } as BriefingData;

      const modelAi = deliveryData.modelAi || "gemini-3.5-flash";
      const prompt = prompts.buildFullCalendarPrompt(fullBriefing, deliveryData.postsCount || 5);
      let jsonData: any = {};

      if (modelAi === "openai-4.5") {
        const apiKey = process.env.OPENAI_SECRET_V2;
        if (!apiKey) throw new Error("OPENAI_SECRET_V2 not configured");
        
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: "gpt-4o",
            messages: [{ role: "system", content: "Você é um estrategista de conteúdo sênior. Responda ESTRITAMENTE em JSON." }, { role: "user", content: prompt }],
            response_format: { type: "json_object" }
          })
        });
        const resJson = await response.json();
        const rawText = resJson.choices?.[0]?.message?.content || "{}";
        jsonData = parseAIJSONResponse(rawText);
      } else {
        const GEMINI_SECRET_API = process.env.GEMINI_SECRET_API;
        if (!GEMINI_SECRET_API) throw new Error("GEMINI_SECRET_API not configured");
        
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
                      id_post: { type: SchemaType.STRING, description: "ID único e dinâmico para este post" },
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
                    required: ["id_post", "day", "theme", "postTitle", "postContent", "cta", "hashtags"]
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

      // Garante que cada post possua o id_post válido, gerando um fallback seguro se necessário
      const finalCalendar = (jsonData.fullCalendar || []).map((post: any) => ({
        ...post,
        id_post: post.id_post || require("crypto").randomUUID()
      }));

      await snapshot.ref.update({
        calendar: finalCalendar,
        status: "pending_approval",
        updatedAt: new Date(),
      });
    } catch (error) {
      logger.error(`Error generating calendar for delivery ${deliveryId}:`, error);
      await snapshot.ref.update({ status: "error" });
    }
  }
);

// --- TRIGGER: INJEÇÃO NO CANVA APÓS APROVAÇÃO ---
export const onPostApproved = onDocumentUpdated(
  {
    document: "partners/{partnerId}/deliveries/{deliveryId}",
    database: "v4-data",
    region: "southamerica-east1",
    secrets: ["GEMINI_SECRET_API"],
    timeoutSeconds: 540,
    memory: "512MiB",
  },
  async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();
    if (!before || !after) return;

    // Lógica simplificada: Verifica se o array 'calendar' existe e se algum post mudou para 'approved'
    const beforeCalendar = before.calendar || [];
    const afterCalendar = after.calendar || [];

    // Localizar se há posts recém-aprovados
    const newlyApprovedPosts = afterCalendar.filter((post: any, index: number) => {
      const oldPost = beforeCalendar[index];
      return post.status === "approved" && oldPost?.status !== "approved";
    });

    if (newlyApprovedPosts.length === 0) return;

    const partnerId = event.params.partnerId;

    try {
      // 1. Buscar a pasta do Canva atrelada ao parceiro
      const partnerDoc = await db.collection("partners").doc(partnerId).get();
      const partnerData = partnerDoc.data();
      const canvaFolderId = partnerData?.canva_folder_id;

      if (!canvaFolderId) {
        logger.warn(`Parceiro ${partnerId} não possui canva_folder_id configurado.`);
        return;
      }

      // 2. Para cada post aprovado, acionar a API do Canva
      for (const post of newlyApprovedPosts) {
        logger.info(`Acionando Autofill do Canva para o post: ${post.id || post.tema} na pasta ${canvaFolderId}`);
        // TODO: Chamar o serviço `autofillCanvaTemplate` passando os textos do post e o folderId
        // await autofillCanvaTemplate({ text: post.copy, folderId: canvaFolderId });
      }

    } catch (error) {
      logger.error(`Erro ao enviar post aprovado para o Canva (Partner: ${partnerId}):`, error);
    }
  }
);
