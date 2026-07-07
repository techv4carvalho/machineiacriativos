import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { db } from "../init";

const CANVA_API_BASE = "https://api.canva.com/rest/v1";

/**
 * Helper: Obtém o token do Canva do usuário e renova caso esteja expirado.
 */
async function getValidCanvaToken(email: string): Promise<string> {
  const userRef = db.collection("users").doc(email.toLowerCase());
  const userDoc = await userRef.get();

  if (!userDoc.exists) {
    throw new Error("Usuário não encontrado.");
  }

  const data = userDoc.data();
  const canvaData = data?.canva_integration;

  if (!canvaData || !canvaData.access_token) {
    throw new Error("Usuário não possui integração com o Canva conectada.");
  }

  // Verifica se o token expirou (ex: expires_in = 14400 segundos = 4 horas)
  const updatedAt = canvaData.updatedAt?.toDate() || new Date();
  const expiresInMs = (canvaData.expires_in || 14400) * 1000;
  const now = new Date();

  // Margem de segurança de 5 minutos (300.000 ms)
  const isExpired = now.getTime() - updatedAt.getTime() >= (expiresInMs - 300000);

    if (isExpired) {
      logger.info(`Token do Canva expirado para ${email}. Iniciando Refresh...`);
      const clientId = process.env['CANVA_CLIENT_ID-2'];
      const clientSecret = process.env['CANVA_CLIENT_SECRET-2'];
  
      if (!clientId || !clientSecret) {
        throw new Error("Credenciais do servidor Canva ausentes.");
      }

    const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

    const response = await fetch(`${CANVA_API_BASE}/oauth/token`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: canvaData.refresh_token
      })
    });

    if (!response.ok) {
      const errData = await response.json();
      logger.error("Falha ao dar refresh no token do Canva", errData);
      throw new Error("A sessão do Canva expirou permanentemente. Por favor, reconecte sua conta.");
    }

    const newData = await response.json();
    
    // Atualiza o Firestore com os novos tokens
    await userRef.set({
      canva_integration: {
        access_token: newData.access_token,
        refresh_token: newData.refresh_token,
        expires_in: newData.expires_in,
        updatedAt: new Date()
      }
    }, { merge: true });

    logger.info(`Token atualizado com sucesso para ${email}`);
    return newData.access_token;
  }

  return canvaData.access_token;
}

// ============================================================================
// CALLABLE: UPLOAD ASSET PARA O CANVA
// ============================================================================
export const uploadAssetToCanva = onCall(
  {
    region: "southamerica-east1",
    memory: "1GiB",
    maxInstances: 10,
    invoker: "public",
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "User must be logged in.");
    }

    const { imageUrl, folderId, assetName } = request.data;

    if (!imageUrl) {
      throw new HttpsError("invalid-argument", "Parâmetros obrigatórios ausentes.");
    }

    try {
      // Sempre usa a conta padrão da agência
      const accessToken = await getValidCanvaToken("canvav4carvalho@gmail.com");

      // 1. Fazer o download da imagem da URL original
      const imageRes = await fetch(imageUrl);
      const imageBuffer = await imageRes.arrayBuffer();

      // 2. Upload para a Asset API do Canva
      // A API Asset Upload requer um POST para iniciar o asset, em formato binário ou multipart.
      // Segundo as docs do Canva, a forma mais fácil é via multipart/form-data
      // ou apenas binário usando Fetch.

      // Aqui abstraímos usando o endpoint de upload direto (quando suportado) 
      // ou requisição em duas etapas conforme documentado pelo Canva Connect.
      // Nota: Implementação básica via Asset Upload (adaptável)
      const canvaUploadRes = await fetch(`${CANVA_API_BASE}/assets`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": imageRes.headers.get("content-type") || "image/jpeg",
          "Asset-Upload-Metadata": JSON.stringify({
            name: assetName || "V4_Generated_Asset",
            parent_folder_id: folderId || undefined
          })
        },
        body: imageBuffer
      });

      if (!canvaUploadRes.ok) {
        const errorData = await canvaUploadRes.json();
        logger.error("Erro no Canva Upload", errorData);
        throw new Error("Erro na API do Canva durante upload");
      }

      const result = await canvaUploadRes.json();
      return { success: true, asset: result.asset };
      
    } catch (error: any) {
      logger.error("Erro na integração com Canva (Upload):", error);
      throw new HttpsError("internal", error.message || "Erro no upload do Canva");
    }
  }
);

// ============================================================================
// CALLABLE: AUTOFILL TEMPLATE CANVA
// ============================================================================
export const autofillCanvaTemplate = onCall(
  {
    region: "southamerica-east1",
    memory: "1GiB",
    maxInstances: 10,
    invoker: "public",
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "User must be logged in.");
    }

    const { brandTemplateId, dataVariables, title } = request.data;

    if (!brandTemplateId) {
      throw new HttpsError("invalid-argument", "brandTemplateId é obrigatório.");
    }

    try {
      // Sempre usa a conta padrão da agência
      const accessToken = await getValidCanvaToken("canvav4carvalho@gmail.com");

      const payload = {
        brand_template_id: brandTemplateId,
        title: title || "V4 Studio - Design Automático",
        data: dataVariables 
        // ex: { text_variables: { "titulo": "..." }, image_variables: { "fundo": { asset_id: "..." } } }
      };

      // Dispara o Job assíncrono de Autofill no Canva
      const autofillRes = await fetch(`${CANVA_API_BASE}/autofills`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!autofillRes.ok) {
        const errorData = await autofillRes.json();
        logger.error("Erro no Canva Autofill", errorData);
        throw new Error("Erro na API de Autofill do Canva");
      }

      const jobData = await autofillRes.json();
      
      // O Canva retorna um job_id que deve ser monitorado por polling pelo Front-end
      return { success: true, job: jobData.job };

    } catch (error: any) {
      logger.error("Erro na integração com Canva (Autofill):", error);
      throw new HttpsError("internal", error.message || "Erro na geração do design");
    }
  }
);

// ============================================================================
// CALLABLE: CREATE CANVA DESIGN FROM ASSET
// ============================================================================
export const createCanvaDesignFromAsset = onCall(
  {
    region: "southamerica-east1",
    memory: "1GiB",
    maxInstances: 10,
    invoker: "public",
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "User must be logged in.");
    }

    const { assetId, width, height } = request.data;

    if (!assetId) {
      throw new HttpsError("invalid-argument", "assetId é obrigatório.");
    }

    try {
      // Sempre usa a conta padrão da agência
      const accessToken = await getValidCanvaToken("canvav4carvalho@gmail.com");

      const payload: any = {
        asset_id: assetId
      };

      if (width && height) {
        payload.design_type = {
          type: "custom",
          width: Math.floor(width),
          height: Math.floor(height)
        };
      }

      const designRes = await fetch(`${CANVA_API_BASE}/designs`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!designRes.ok) {
        const errorData = await designRes.json();
        logger.error("Erro no Canva Create Design", errorData);
        throw new Error("Erro na API do Canva ao criar design");
      }

      const result = await designRes.json();
      
      // O Canva retorna a design no objeto result.design, que contém a url
      return { success: true, design: result.design };

    } catch (error: any) {
      logger.error("Erro na integração com Canva (Create Design):", error);
      throw new HttpsError("internal", error.message || "Erro ao criar design no Canva");
    }
  }
);
