import { NextRequest, NextResponse } from "next/server";
import { adminFirestore, adminAuth } from "@/lib/firebase-admin";

// Force this route to run on the server only
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    // Get the authorization header
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Missing or invalid authorization header" }, { status: 401 });
    }

    const idToken = authHeader.split("Bearer ")[1];

    // Verify the Firebase ID token
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    const uid = decodedToken.uid;

    // Get user info from Firebase Auth
    const userRecord = await adminAuth.getUser(uid);

    const userInfo = {
      uid: userRecord.uid,
      email: userRecord.email || null,
      photoUrl: userRecord.photoURL || null,
      displayName: userRecord.displayName || null,
    };

    // Create or update user document in Firestore
    await adminFirestore.collection("users").doc(uid).set(userInfo, { merge: true });

    console.log(`User created/updated: ${JSON.stringify(userInfo)}`);

    return NextResponse.json({ success: true, user: userInfo });
  } catch (error) {
    console.error("Error creating user:", error);
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}

