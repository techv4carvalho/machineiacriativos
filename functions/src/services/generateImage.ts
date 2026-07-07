// /functions/src/services/generateImage.ts
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { db, storage } from "../init"; 
import * as admin from "firebase-admin";
import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";
import { AgentsService } from "./agentDesign";

export const generateImageSocialMedia = onCall({
  region: "southamerica-east1",
  timeoutSeconds: 540,
  invoker: "public",
  memory: "512MiB",
  maxInstances: 10,
  secrets: ["GEMINI_IMAGES_API", "OPENAI_SECRET_V2"],
  cors: true,
}, async (request) => {

  // --- 1. Autenticação ---
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Você precisa estar logado.");
  }
  const userEmail = request.auth.token.email;
  if (!userEmail) throw new HttpsError("failed-precondition", "Email inválido.");

  // --- 2. Mapeamento de Variáveis (Blocos) ---
  
  // Variáveis de Sistema (Não enviadas para a IA)
  const modelAi = request.data.modelAi || 'gemini-3-pro-image-preview';
  const partnerId = request.data.partnerId;

  // Bloco 1: config_image (Parâmetros gerais de geração)
  const userPrompt = request.data.prompt;
  const style = request.data.style;
  const size = request.data.size || "1:1";
  const quantity = request.data.quantity || 1;
  const language = request.data.language || 'pt-br';
  const refImages = request.data.refImages;
  const productAsset = request.data.productAsset;
  const productFidelity = request.data.productFidelity || 'strict';
  const legenda = request.data.legenda || null;
  const themeStyle = request.data.themeStyle || 'light';
  const fontStyle = request.data.fontStyle || 'heading';

  // Bloco 2: client_style (Identidade visual da marca)
  const clientStyle = request.data.clientStyle;
  const noLogo = request.data.noLogo;
  const additionalStyleSpec = request.data.additionalStyleSpec;

  // Bloco 3: prompt_visual (Textos e overlays)
  const copyText = request.data.copyText;
  const noText = request.data.noText;
  
  if (!userPrompt) throw new HttpsError("invalid-argument", "O prompt é obrigatório.");

  try {
    // --- 3. Verificação de Limites ---
    const userDocRef = db.collection("users").doc(userEmail);
    const countSnapshot = await userDocRef.collection("generated_images").count().get();
    const currentUsage = countSnapshot.data().count;
    
    const userDocSnap = await userDocRef.get();
    const accessLevel = userDocSnap.data()?.access_level || 'collaborator';

    // Se for admin_master, não tem limites.
    if (accessLevel !== 'adm_master') {
      const totalLimit = 100; 
      if (currentUsage >= totalLimit) {
        throw new HttpsError("resource-exhausted", "Limite de imagens atingido para a sua Role.");
      }
    }

    // --- 4. Engenharia de Prompt via Agent Design ---
    let fullPrompts: string[] = [];
    let fallbackPrompt = "";
    try {
      console.log("[generateImage] Refinando prompt via AgentsService...");
      const resultPrompt = await AgentsService.refineDesignPrompt(
        userPrompt,
        style,
        modelAi === "openai-4.5" ? "openai-4.5" : "gemini-3-pro-image-preview", // usa o modelo certo p/ texto
        copyText,
        clientStyle,
        refImages,
        language,
        size,
        quantity,
        noText,
        noLogo,
        productAsset,
        productFidelity,
        themeStyle,
        fontStyle,
        additionalStyleSpec
      );
      
      if (Array.isArray(resultPrompt)) {
         fullPrompts = resultPrompt;
         fallbackPrompt = resultPrompt[0];
         console.log("[generateImage] Prompts sequenciais recebidos:", fullPrompts.length);
      } else {
         fallbackPrompt = resultPrompt;
         fullPrompts = Array(quantity).fill(resultPrompt);
         console.log("[generateImage] Prompt refinado:", fallbackPrompt.substring(0, 100) + "...");
      }
      
    } catch (err: any) {
      console.error("[generateImage] Falha ao refinar prompt. Usando fallback básico.", err);
      // Fallback
      let fallbackParts = [userPrompt];
      if (style) fallbackParts.push(`Visual style: ${style}`);
      fallbackPrompt = fallbackParts.join('. ');
      fullPrompts = Array(quantity).fill(fallbackPrompt);
    }
    
    // --- 5. Geração Multi-Modelo ---
    const selectedModel = modelAi || 'gemini-2.5-flash-image';
    let imageBuffers: Buffer[] = [];
    let textOutput: string | undefined;

    const generateTasks = Array.from({ length: quantity }).map(async (_, i) => {
        let currentBuffer: Buffer | null = null;
        let currentPrompt = fullPrompts[i] || fullPrompts[0];
        
        if (selectedModel === 'openai-4.5') {
           const apiKey = process.env.OPENAI_SECRET_V2;
           if (!apiKey) throw new Error("API Key OpenAI ausente.");

           let openaiSize: "1024x1024" | "1024x1792" | "1792x1024" = "1024x1024";
           if (size === "9:16" || size === "3:4" || size === "Stories (9:16)" || size === "Portrait (3:4)") openaiSize = "1024x1792";
           if (size === "16:9" || size === "Landscape (16:9)") openaiSize = "1792x1024";

           console.log(`[OpenAI] Enviando prompt para gpt-image-2... (Imagem ${i + 1}/${quantity})`);
           
           const orgBackup = process.env.OPENAI_ORG_ID;
           const projBackup = process.env.OPENAI_PROJECT_ID;
           delete process.env.OPENAI_ORG_ID;
           delete process.env.OPENAI_PROJECT_ID;

           let openai: OpenAI;
           try {
             openai = new OpenAI({ apiKey });
           } finally {
             if (orgBackup) process.env.OPENAI_ORG_ID = orgBackup;
             if (projBackup) process.env.OPENAI_PROJECT_ID = projBackup;
           }

           const response = await openai.images.generate({
             model: "gpt-image-2",
             prompt: currentPrompt.substring(0, 3999),
             n: 1,
             size: openaiSize
           });

           const b64Data = response.data?.[0]?.b64_json;
           const urlData = response.data?.[0]?.url;
           
           if (b64Data) {
             currentBuffer = Buffer.from(b64Data, "base64");
           } else if (urlData) {
             const imageRes = await fetch(urlData);
             const arrayBuffer = await imageRes.arrayBuffer();
             currentBuffer = Buffer.from(arrayBuffer);
           } else {
             throw new Error("Nenhum dado de imagem retornado pela OpenAI.");
           }
        } else {
           const API_KEY = process.env.GEMINI_IMAGES_API;
           if (!API_KEY) throw new Error("API Key Gemini ausente.");

           console.log(`[API AI Image] Gerando via Gemini... (Imagem ${i + 1}/${quantity})`);
           const ai = new GoogleGenAI({ apiKey: API_KEY });
           const MODEL_NAME = 'gemini-2.5-flash-image'; 

           try {
               const response = await ai.models.generateContent({
                   model: MODEL_NAME,
                   contents: {
                       parts: [{ text: currentPrompt }],
                   },
                   config: {
                       imageConfig: {
                           aspectRatio: size || "1:1",
                       },
                   },
               });

               const candidate = response.candidates?.[0];
               if (candidate?.content?.parts) {
                   for (const part of candidate.content.parts) {
                       if (part.inlineData && part.inlineData.data) {
                           currentBuffer = Buffer.from(part.inlineData.data, "base64");
                       }
                   }
               }
               if (!currentBuffer) {
                   throw new Error("Nenhuma imagem em formato base64 retornada pelo Gemini.");
               }
           } catch (genErr: any) {
               throw new Error(`Erro Gemini Image: ${genErr.message}`);
           }
        }

        if (!currentBuffer) {
            if (textOutput) throw new Error(`Erro na geração: ${textOutput}`);
            throw new Error("Nenhuma imagem foi encontrada na resposta da IA.");
        }
        
        return currentBuffer;
    });

    imageBuffers = await Promise.all(generateTasks);

    // --- 5. Upload no Storage e Persistência ---
    const bucket = storage.bucket('studiov4carvalho.firebasestorage.app');
    const batchGroupId = Date.now(); // Generated once for the whole batch
    const tipo = quantity > 1 ? 'carrossel' : 'postunico';

    const uploadTasks = imageBuffers.map(async (buffer, i) => {
        const randomId = Math.random().toString(36).substring(7);
        const savedPrompt = fullPrompts[i] || fallbackPrompt;
        
        const filePath = partnerId 
          ? `generated_images/partners/${partnerId}/${tipo}/${batchGroupId}/${batchGroupId}_${randomId}_${i}.png`
          : `generated_images/${userEmail}/${tipo}/${batchGroupId}/${batchGroupId}_${randomId}_${i}.png`;

        const file = bucket.file(filePath);

        await file.save(buffer, {
          metadata: { 
            contentType: "image/png",
            metadata: { originalPrompt: userPrompt, refinedPrompt: savedPrompt, sequenceIndex: i.toString() }
          }
        });

        await file.makePublic();
        const signedUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;

        // Persistência Firestore
        const imageDoc = {
          userId: userEmail,
          originalPrompt: userPrompt,
          refinedPrompt: savedPrompt,
          url: signedUrl,
          storagePath: filePath,
          modelUsed: selectedModel,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          sequenceIndex: i,
          groupId: batchGroupId,
          isCarousel: quantity > 1,
          legenda: legenda,
          styleName: request.data.styleName || null
        };

        if (partnerId) {
          await db.collection("partners").doc(partnerId).collection("generated_images").add(imageDoc);
        } else {
          await userDocRef.collection("generated_images").add(imageDoc);
        }

        return signedUrl;
    });

    const signedUrls = await Promise.all(uploadTasks);

    // Return the array of urls and the first one as imageUrl for backwards compatibility
    return { success: true, imageUrl: signedUrls[0], imageUrls: signedUrls, groupId: batchGroupId };

  } catch (error: any) {
    console.error("Erro Geração Imagem:", error);
    throw new HttpsError("internal", "Erro na geração da imagem: " + error.message);
  }
});