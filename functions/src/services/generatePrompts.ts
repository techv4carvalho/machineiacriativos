// src/services/generatePrompts.ts
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";

export const suggestImagePrompts = onCall({
  region: "southamerica-east1",
  timeoutSeconds: 540,
  memory: "512MiB",
  invoker: "public",
  maxInstances: 10,
  secrets: ["GEMINI_SECRET_API"],
}, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Você precisa estar logado.");
  }

  const { postTitle, postContent } = request.data;
  const API_KEY = process.env.GEMINI_SECRET_API;

  if (!API_KEY) {
    throw new HttpsError("internal", "API Key não configurada.");
  }

  try {
    const genAI = new GoogleGenerativeAI(API_KEY);

    const prompt = `
      Você é um especialista em Direção de Arte e Design para Redes Sociais.
      Sua tarefa é criar 3 opções de PROMPTS conceituais para gerar imagens que ilustrem o seguinte post:

      TÍTULO: ${postTitle}
      CONTEÚDO: ${postContent}

      REGRAS OBRIGATÓRIAS (CRÍTICO):
      1. Foco no Sujeito: Descreva APENAS o conceito, a cena, os objetos e a metáfora visual.
      2. NÃO defina cores: O sistema já aplica as cores da marca automaticamente.
      3. NÃO defina tipografia ou fontes: O sistema já injeta a tipografia do cliente.
      4. NÃO mencione logos ou marcas d'água: O sistema tem variáveis próprias para isso.
      5. Formato de cena: Crie cenários para redes sociais com espaço negativo para textos.
      6. Seja descritivo e visual, mas limite-se ao CONTEÚDO DA IMAGEM.
      7. IDIOMA: Os prompts DEVEM SER ESCRITOS EM PORTUGUÊS DO BRASIL (PT-BR).
    `;

    const model = genAI.getGenerativeModel({
      model: 'gemini-3.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: SchemaType.OBJECT,
          properties: {
            suggestions: {
              type: SchemaType.ARRAY,
              items: {
                type: SchemaType.OBJECT,
                properties: {
                  title: { 
                    type: SchemaType.STRING, 
                    description: "Nome curto da opção (ex: Metáfora 3D, Cena Realista, Interface)" 
                  },
                  description: { 
                    type: SchemaType.STRING, 
                    description: "O prompt conceitual descrevendo a cena e os elementos estritamente em PORTUGUÊS DO BRASIL (PT-BR)" 
                  }
                },
                required: ["title", "description"]
              }
            }
          },
          required: ["suggestions"]
        }
      }
    });

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    if (!responseText) {
      throw new Error("Falha ao gerar sugestões.");
    }

    return JSON.parse(responseText);

  } catch (error: any) {
    console.error("Erro ao sugerir prompts:", error);
    throw new HttpsError("internal", "Erro ao processar sugestões: " + error.message);
  }
});
