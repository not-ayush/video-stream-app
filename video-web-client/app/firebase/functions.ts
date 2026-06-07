import { auth } from "./firebase";

const PROCESSOR_BASE_URL = process.env.NEXT_PUBLIC_PROCESSOR_BASE_URL || "http://localhost:3000";

export interface Video {
  id?: string;
  uid?: string;
  filename?: string;
  status?: "processing" | "processed";
  title?: string;
  description?: string;
}

export async function getVideos(): Promise<Video[]> {
  const response = await fetch("/api/videos");
  if (!response.ok) {
    throw new Error("Failed to fetch videos");
  }
  return response.json();
}

export async function createUserProfile(): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    return;
  }

  const idToken = await user.getIdToken();

  const response = await fetch("/api/users", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  if (!response.ok) {
    console.error("Failed to create user profile");
  }
}

export async function uploadVideo(file: File) {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("User must be authenticated to upload videos");
  }

  const idToken = await user.getIdToken();

  const formData = new FormData();
  formData.append("file", file);
  formData.append("fileExtension", file.name.split(".").pop() || "mp4");

  const response = await fetch(`${PROCESSOR_BASE_URL}/upload`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Upload failed: ${error}`);
  }

  return await response.json();
}

export async function processVideo(videoId: string, inputPath: string, inputFileName: string, title?: string, description?: string) {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("User must be authenticated to process videos");
  }

  const idToken = await user.getIdToken();

  const response = await fetch(`${PROCESSOR_BASE_URL}/process`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${idToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      videoId,
      inputPath,
      inputFileName,
      title,
      description,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Processing failed: ${error}`);
  }

  return await response.json();
}

