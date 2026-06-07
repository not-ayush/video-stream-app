// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User, connectAuthEmulator } from "firebase/auth";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDf3P2kYbZAX00tUpMLPpvck9SNygSXLfk",
  authDomain: "video-service-fb9b6.firebaseapp.com",
  projectId: "video-service-fb9b6",
  storageBucket: "video-service-fb9b6.firebasestorage.app",
  messagingSenderId: "227291420066",
  appId: "1:227291420066:web:f9ead0628c764eae938efb",
};

// Initialize Firebase only if it hasn't been initialized yet
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);

/**
 * Signs the user in with a Google popup and creates user profile.
 * @returns A promise that resolves with the user's credentials.
 */
export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, new GoogleAuthProvider());

  // Create user profile in Firestore after successful sign-in
  try {
    const idToken = await result.user.getIdToken();
    await fetch("/api/users", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
  } catch (error) {
    console.error("Failed to create user profile:", error);
  }

  return result;
}

/**
 * Signs the user out.
 * @returns A promise that resolves when the user is signed out.
 */
export function signOut() {
  return auth.signOut();
}

/**
 * Trigger a callback when user auth state changes.
 * @returns A function to unsubscribe callback.
 */
export function onAuthStateChangedHelper(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

