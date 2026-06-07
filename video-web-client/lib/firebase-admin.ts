import { initializeApp, getApps, cert, App } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";
import { getAuth, Auth } from "firebase-admin/auth";
import * as path from "path";
import * as fs from "fs";

let app: App;
let firestore: Firestore;
let auth: Auth;

function initializeFirebaseAdmin() {
  if (getApps().length > 0) {
    app = getApps()[0];
  } else {
    // Try service account JSON file first
    const serviceAccountPath = path.join(process.cwd(), "service-account.json");

    if (fs.existsSync(serviceAccountPath)) {
      const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
      app = initializeApp({
        credential: cert(serviceAccount),
      });
    } else {
      // Fallback to environment variable
      const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

      if (serviceAccountJson) {
        try {
          const serviceAccount = JSON.parse(serviceAccountJson);

          // Fix private key formatting - replace literal \n with actual newlines
          if (serviceAccount.private_key) {
            serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");
          }

          app = initializeApp({
            credential: cert(serviceAccount),
          });
        } catch (error) {
          console.error("Failed to initialize Firebase Admin:", error);
          throw error;
        }
      } else {
        // For local development, use application default credentials
        // Run: gcloud auth application-default login
        app = initializeApp();
      }
    }
  }

  firestore = getFirestore(app);
  auth = getAuth(app);

  return { app, firestore, auth };
}

// Initialize on first import
const initialized = initializeFirebaseAdmin();

export const adminApp = initialized.app;
export const adminFirestore = initialized.firestore;
export const adminAuth = initialized.auth;

