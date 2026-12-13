import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

export function getAdminApp() {
  const appName = "inzly-server";
  const existingApp = getApps().find((app) => app.name === appName);

  if (existingApp) {
    return existingApp;
  }

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID;

  if (!projectId) {
    return null;
  }

  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const hasServiceAccountConfig = Boolean(clientEmail || privateKey);

  if (hasServiceAccountConfig && (!clientEmail || !privateKey)) {
    throw new Error("Set both FIREBASE_ADMIN_CLIENT_EMAIL and FIREBASE_ADMIN_PRIVATE_KEY.");
  }

  if (clientEmail && privateKey) {
    if (!/-----BEGIN (?:RSA )?PRIVATE KEY-----/.test(privateKey) || !/-----END (?:RSA )?PRIVATE KEY-----/.test(privateKey)) {
      throw new Error("FIREBASE_ADMIN_PRIVATE_KEY must be the PEM private key from a Firebase service-account JSON file.");
    }

    return initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
      projectId,
    }, appName);
  }

  return initializeApp({ projectId }, appName);
}

export async function verifyUserToken(token: string) {
  const app = getAdminApp();

  if (!app) {
    throw new Error("Server-side Firebase authentication is not configured.");
  }

  return getAuth(app).verifyIdToken(token);
}

export function getAdminFirestore() {
  const app = getAdminApp();

  if (!app) {
    throw new Error("Server-side Firestore is not configured.");
  }

  return getFirestore(app);
}
