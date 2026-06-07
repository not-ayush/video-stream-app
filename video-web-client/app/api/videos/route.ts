import { NextResponse } from "next/server";
import { adminFirestore } from "@/lib/firebase-admin";

// Force this route to run on the server only
export const runtime = "nodejs";

export interface Video {
  id?: string;
  uid?: string;
  filename?: string;
  status?: "processing" | "processed";
  title?: string;
  description?: string;
}

export async function GET() {
  try {
    const querySnapshot = await adminFirestore.collection("videos").limit(10).get();

    const videos = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Video[];

    return NextResponse.json(videos);
  } catch (error) {
    console.error("Error fetching videos:", error);
    return NextResponse.json({ error: "Failed to fetch videos" }, { status: 500 });
  }
}

