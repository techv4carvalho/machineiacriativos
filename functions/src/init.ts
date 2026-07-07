// functions/src/init.ts
import * as admin from "firebase-admin";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

const app = initializeApp();

export const db = getFirestore(app, "v4-data");
export const storage = getStorage(app);
export const adminAuth = admin.auth();
