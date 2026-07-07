import { onCall, HttpsError } from "firebase-functions/v2/https";
import { GoogleGenerativeAI, SchemaType, Schema } from "@google/generative-ai";
import * as logger from "firebase-functions/logger";

const FeedThemeSchema: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    temas: {
      type: SchemaType.ARRAY,
      description: "Lista de temas do storytelling do feed",
      items: {
        type: SchemaType.OBJECT,
        properties: {
          qnt_post: {
            type: SchemaType.NUMBER,
            description: "A ordem sugerida deste post na linha do tempo do feed (ex: 1, 2, 3)."
          },
          tema_post: {
            type: SchemaType.STRING,
            description: "O tema ou assunto central deste post específico."
          },
          objetivo_feed: {
            type: SchemaType.STRING,
            description: "O objetivo estratégico deste post na jornada do funil (ex: Consciência, Desejo, Gerar Conversão, Educação)."
          },
          descricao: {
            type: SchemaType.STRING,
            description: "Uma breve descrição do raciocínio e o que este post vai abordar."
          }
        },
        required: ["qnt_post", "tema_post", "objetivo_feed", "descricao"]
      }
    }
  },
  required: ["temas"]
};

export const generateFeed = onCall({
  region: "southamerica-east1",
  timeoutSeconds: 300,
  memory: "256MiB",
  invoker: "public",
  secrets: ["GEMINI_SECRET_API"],
}, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Você precisa estar logado para gerar a linha editorial.");
  }

  const { context, objetivo, quantidade, existingPosts } = request.data;
  
  if (!context || !objetivo || !quantidade) {
    throw new HttpsError("invalid-argument", "Forneça o contexto, o objetivo e a quantidade de posts.");
  }

  const existingCount = existingPosts ? existingPosts.length : 0;
  const remainingCount = quantidade - existingCount;

  if (remainingCount <= 0) {
     throw new HttpsError("invalid-argument", "A quantidade de posts solicitada já foi atingida pelo conteúdo existente.");
  }

  let existingContext = '';
  if (existingPosts && existingPosts.length > 0) {
    existingContext = `
Atenção: O funil já possui ${existingCount} posts definidos. O seu papel é continuar o raciocínio lógico gerando os ${remainingCount} posts restantes.
Posts já criados:
${JSON.stringify(existingPosts, null, 2)}
`;
  }

  const prompt = `Você é um estrategista de marketing e criação de conteúdo. 
Sua tarefa é analisar o contexto da marca e criar uma **Linha Editorial de Storytelling** para o Feed do Instagram.
Você deve construir uma jornada de raciocínio lógico que conecte os posts para criar um funil de Gerar Conversão.

Contexto da Marca:
${JSON.stringify(context, null, 2)}

Objetivo Global do Feed: "${objetivo}"
Quantidade TOTAL de posts na jornada: ${quantidade} (Este é um funil com ${quantidade} passos).
${existingContext}

Regras:
1. Analise o contexto e crie uma sequência coerente para os ${remainingCount} posts que faltam.
2. Cada tema gerado deve ter um objetivo específico no funil e estar em sintonia com os posts já criados.
3. A numeração (qnt_post) dos novos posts deve continuar de onde os existentes pararam (ex: se já existem 2 posts, você deve gerar a ordem a partir de 3).
4. Seja direto e retorne a estrutura exatamente como o schema JSON solicita, com os ${remainingCount} novos temas.
`;

  try {
    const GEMINI_SECRET_API = process.env.GEMINI_SECRET_API;
    if (!GEMINI_SECRET_API) throw new Error("GEMINI_SECRET_API não configurado.");
    
    const genAI = new GoogleGenerativeAI(GEMINI_SECRET_API);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-3.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: FeedThemeSchema,
      }
    });

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    const data = JSON.parse(rawText);

    return { success: true, temas: data.temas };

  } catch (error: any) {
    logger.error("Erro ao gerar linha editorial:", error);
    throw new HttpsError("internal", "Erro ao gerar linha editorial: " + error.message);
  }
});
