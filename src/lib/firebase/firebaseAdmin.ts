// src/lib/firebase/firebase-admin.ts + data:

import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore"; // 1. IMPORTANTE: Adicione esta importação
import { getStorage } from "firebase-admin/storage";

// A interface e a função para obter as credenciais continuam perfeitas.
interface FirebaseAdminCredentials {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

function getCredentials(): FirebaseAdminCredentials {
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;
  if (
    !process.env.FIREBASE_PROJECT_ID ||
    !process.env.FIREBASE_CLIENT_EMAIL ||
    !privateKey
  ) {
    throw new Error(
      "As variáveis de ambiente do Firebase Admin não estão definidas corretamente.",
    );
  }
  return {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: privateKey.replace(/\\n/g, "\n"),
  };
}

// O Padrão Singleton:
// Esta função garante que a inicialização ocorra apenas uma vez.
function initializeAdmin() {
  if (admin.apps.length > 0) {
    return admin.app();
  }

  // Se não, inicialize um novo app com as credenciais.
  try {
    const credentials = getCredentials();
    const app = admin.initializeApp({
      credential: admin.credential.cert(credentials),
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'gs://studiov4carvalho.firebasestorage.app',
    });
    console.log("Firebase Admin App inicializado pela primeira vez.");
    return app;
  } catch (error: any) {
    console.error(
      "Falha CRÍTICA ao inicializar o Firebase Admin App:",
      error.message,
    );
    // Em tempo de build, as variáveis podem não estar presentes. Retornamos null para não quebrar o build.
    return null;
  }
}

// Inicializamos o app usando nossa função segura.
const app = initializeAdmin();
const db = app ? getFirestore(app, "v4-data") : ({} as any);
const auth = app ? admin.auth() : ({} as any);
const storage = app ? getStorage(app) : ({} as any);

export { db, auth, storage };
