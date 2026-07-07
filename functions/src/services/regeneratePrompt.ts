import { onCall, HttpsError } from "firebase-functions/v2/https";
import { GoogleGenerativeAI } from "@google/generative-ai";
import * as logger from "firebase-functions/logger";

const REGENERATE_PROMPT_SYSTEM = `
Você é um especialista em engenharia de prompt para IA generativa de imagens (Midjourney, DALL-E, etc).
Sua tarefa é receber um "Prompt Original", ler as "Instruções de Ajuste" do usuário e um "Estilo Opcional", e então reescrever o prompt.

REGRAS ESTritas:
1. Mantenha a essência do prompt original.
2. Aplique as mudanças solicitadas nas instruções de ajuste.
3. Se o estilo for fornecido, incorpore-o no final do prompt como diretrizes visuais.
4. Responda APENAS com o novo prompt em INGLÊS. Não adicione textos explicativos, aspas, saudações ou comentários. Apenas o prompt final pronto para ser enviado ao gerador de imagens.
`;

export const regeneratePrompt = onCall({
  region: "southamerica-east1",
  timeoutSeconds: 300,
  memory: "256MiB",
  invoker: "public",
  secrets: ["GEMINI_SECRET_API"],
  cors: true,
}, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Você precisa estar logado.");
  }

  const { originalPrompt, instructions, style } = request.data;
  
  if (!originalPrompt || !instructions) {
    throw new HttpsError("invalid-argument", "Prompt original e instruções são obrigatórios.");
  }

  try {
    const apiKey = process.env.GEMINI_SECRET_API;
    if (!apiKey) {
      throw new HttpsError("internal", "Configuração de API Key ausente.");
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });

    let userMessage = `Prompt Original:\n${originalPrompt}\n\nInstruções de Ajuste:\n${instructions}`;
    if (style) {
      userMessage += `\n\nEstilo Obrigatório:\n${style}`;
    }

    const result = await model.generateContent([
      { text: REGENERATE_PROMPT_SYSTEM },
      { text: userMessage }
    ]);
    
    const response = await result.response;
    const newPrompt = response.text().trim();

    return { success: true, newPrompt };
  } catch (error: any) {
    logger.error("Erro na regeneração de prompt:", error);
    throw new HttpsError("internal", "Erro ao comunicar com a API do Gemini.", error.message);
  }
});
