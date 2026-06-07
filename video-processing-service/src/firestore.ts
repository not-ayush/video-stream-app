import { credential } from "firebase-admin";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

// Initialize Firebase Admin with service account from environment
const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

if (serviceAccountJson) {
  const serviceAccount = JSON.parse(serviceAccountJson);
  initializeApp({
    credential: credential.cert(serviceAccount),
  });
} else {
  // Fallback to application default credentials for local development
  initializeApp({
    credential: credential.applicationDefault(),
  });
}

const firestore = getFirestore();
firestore.settings({ ignoreUndefinedProperties: true });

const videoCollectionId = "videos";

export interface Video {
  id?: string;
  uid?: string;
  filename?: string;
  status?: "processing" | "processed";
  title?: string;
  description?: string;
}

async function getVideo(videoId: string) {
  const snapshot = await firestore.collection(videoCollectionId).doc(videoId).get();
  return (snapshot.data() as Video) ?? {};
}

export function setVideo(videoId: string, video: Video) {
  return firestore.collection(videoCollectionId).doc(videoId).set(video, { merge: true });
}

export async function isVideoNew(videoId: string) {
  const video = await getVideo(videoId);
  return video?.status === undefined;
}

