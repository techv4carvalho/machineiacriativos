import { onCall, HttpsError } from "firebase-functions/v2/https";
import { GoogleGenerativeAI } from "@google/generative-ai";
import * as logger from "firebase-functions/logger";
import { parseAIJSONResponse } from "../utils/jsonUtils";

export const generateLegend = onCall({
  region: "southamerica-east1",
  timeoutSeconds: 300,
  memory: "256MiB",
  invoker: "public",
  secrets: ["GEMINI_SECRET_API"],
}, async (request) => {
  // 1. Autenticação
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Você precisa estar logado para gerar a legenda.");
  }

  const { contextText, imageBase64, mimeType, images, slideTexts, objetivoPost } = request.data;
  
  if (!contextText && !imageBase64 && !(images && images.length > 0) && !slideTexts) {
    throw new HttpsError("invalid-argument", "Forneça um texto de contexto, imagens ou conteúdo de slides.");
  }

  // 2. Construir o Prompt
  const prompt = `Você é um estrategista de conteúdo e branding sênior, especialista em criar posts altamente persuasivos para redes sociais.
Sua tarefa é analisar o contexto fornecido (e a imagem, caso exista) para criar um post estruturado com Título (Head), Tema e Legenda.

Contexto sugerido ou Tópico:
"${contextText || "Criar um post com base nas informações anexas."}"

${slideTexts ? `\nInformações adicionais dos slides/imagens (Contexto do Carrossel/Post):\n${slideTexts}\n` : ""}
${objetivoPost ? `Objetivo do Post no Funil: "${objetivoPost}"` : ""}

Regras absolutas:
1. O 'head' (título/gancho) deve ser extremamente atrativo para prender a atenção logo na primeira linha.
2. O 'tema' deve resumir em 2 a 4 palavras o assunto principal do post.
3. A 'legend' (legenda) deve ser persuasiva, geradora de desejo ou engajamento, utilizando técnicas de copywriting (como AIDA ou PAS) quando aplicável. Deve ser texto limpo, livre de formatação JSON (como chaves ou contra-barras).
4. No final da 'legend', inclua EXATAMENTE 3 hashtags relevantes.
5. O tom deve ser profissional, seguro e comercial.
6. Se houver conteúdo de múltiplos slides, crie uma legenda coesa que introduza e convide o usuário a arrastar para o lado.
7. Crie uma Call to Action (CTA) clara, direta e forte para o post, incentivando engajamento, clique no link ou venda.`;

  try {
    const GEMINI_SECRET_API = process.env.GEMINI_SECRET_API;
    if (!GEMINI_SECRET_API) throw new Error("GEMINI_SECRET_API não configurado.");
    
    const { SchemaType } = require("@google/generative-ai");
    const PostSchema = {
      type: SchemaType.OBJECT,
      properties: {
        head: { type: SchemaType.STRING, description: "Título ou gancho inicial muito atrativo do post" },
        tema: { type: SchemaType.STRING, description: "Assunto central resumido (ex: Nutrição Esportiva, Lançamento Inverno)" },
        legend: { type: SchemaType.STRING, description: "Texto completo da legenda incluindo as 3 hashtags no final" },
        cta: { type: SchemaType.STRING, description: "Call to Action (Chamada para Ação) direcionada e persuasiva" }
      },
      required: ["head", "tema", "legend", "cta"]
    };

    const genAI = new GoogleGenerativeAI(GEMINI_SECRET_API);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-3.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: PostSchema,
      }
    });

    const contentParts: any[] = [prompt];

    // Retro-compatibility with single image
    if (imageBase64) {
      contentParts.push({
        inlineData: {
          data: imageBase64,
          mimeType: mimeType || "image/jpeg"
        }
      });
    }

    // New multi-image format
    if (images && Array.isArray(images)) {
      images.forEach((img: any) => {
        if (img.base64) {
          contentParts.push({
            inlineData: {
              data: img.base64,
              mimeType: img.mimeType || "image/jpeg"
            }
          });
        }
      });
    }

    const result = await model.generateContent(contentParts);
    const rawText = result.response.text();
    const data = parseAIJSONResponse(rawText);

    return { 
      success: true, 
      legend: data.legend, // retro-compatibilidade com a rota antiga
      head: data.head,
      tema: data.tema,
      cta: data.cta
    };

  } catch (error: any) {
    logger.error("Erro ao gerar legenda via IA:", error);
    throw new HttpsError("internal", "Erro ao gerar legenda: " + error.message);
  }
});
