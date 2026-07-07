import { onCall, HttpsError } from "firebase-functions/v2/https";
import { GoogleGenerativeAI } from "@google/generative-ai";

export const generateBrandPositioning = onCall({
  region: "southamerica-east1",
  timeoutSeconds: 300,
  memory: "256MiB",
  invoker: "public",
  secrets: ["GEMINI_SECRET_API"],
}, async (request) => {
  // 1. Autenticação
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Você precisa estar logado para gerar o posicionamento.");
  }

  const data = request.data;
  
  if (!data.brandName || !data.brandNiche) {
    throw new HttpsError("invalid-argument", "Dados básicos da marca não fornecidos.");
  }

  // 2. Construir o Prompt
  const prompt = `Você é um estrategista de branding sênior. 
Abaixo estão os dados de uma marca. Sua tarefa é analisar todas essas informações e gerar um único texto conciso e extremamente profissional (cerca de 2 a 3 parágrafos) que defina o "Posicionamento Estratégico" da marca.
O posicionamento deve focar em como a marca resolve o problema do cliente ideal através de seus diferenciais, considerando fortemente como a marca deseja ser percebida.

Dados da Marca:
- Nome da Empresa: ${data.brandName}
- Website: ${data.brandWebsite || "N/A"}
- Atuação: ${data.brandSpecialty || "N/A"}
- Nicho de Mercado: ${data.brandNiche}
- Diferenciais e DNA: ${data.brandDifferentiator || "N/A"}
- Cliente Ideal: ${data.idealCustomerProfile || "N/A"}

Desejo de Percepção no Mercado (Visão/Sugestão do cliente):
"${data.sugestPosition || "Nenhuma visão específica fornecida."}"

Regras:
1. Responda APENAS com o texto final do posicionamento, sem títulos, sem introduções como "Aqui está o posicionamento...".
2. O tom de voz deve ser seguro, comercial e altamente profissional.`;

  try {
    const GEMINI_SECRET_API = process.env.GEMINI_SECRET_API;
    if (!GEMINI_SECRET_API) throw new Error("GEMINI_SECRET_API não configurado.");
    
    const genAI = new GoogleGenerativeAI(GEMINI_SECRET_API);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-3.5-flash"
    });

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();

    return { success: true, positioning: rawText.trim() };

  } catch (error: any) {
    console.error("Erro ao gerar posicionamento via IA:", error);
    throw new HttpsError("internal", "Erro ao gerar posicionamento: " + error.message);
  }
});
