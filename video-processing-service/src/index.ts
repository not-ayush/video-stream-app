import express from "express";
import multer from "multer";
import {
  setupDirectories,
  downloadRawVideo,
  uploadProcessedVideo,
  convertVideo,
  deleteRawVideo,
  deleteProcessedVideo,
  uploadToRawDataset,
  deleteRawVideoFromDataset,
} from "./hf-storage";
import { isVideoNew, setVideo } from "./firestore";
import { getAuth } from "firebase-admin/auth";

setupDirectories();

const app = express();
app.use(express.json());

// Enable CORS for local development
app.use((req, res, next) => {
  const allowedOrigins = ["http://localhost:3000", "http://localhost:3001"];
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

const upload = multer({ storage: multer.memoryStorage() });

// Middleware to verify Firebase ID token
async function verifyFirebaseToken(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).send("Unauthorized: Missing or invalid Authorization header");
  }

  const idToken = authHeader.split("Bearer ")[1];

  try {
    const decodedToken = await getAuth().verifyIdToken(idToken);
    (req as any).user = decodedToken;
    next();
  } catch (error) {
    console.error("Error verifying token:", error);
    return res.status(401).send("Unauthorized: Invalid token");
  }
}

app.post("/upload", verifyFirebaseToken, upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    const user = (req as any).user;
    const uid = user.uid;

    if (!file) {
      return res.status(400).send("Bad Request: No file provided");
    }

    const fileExtension = req.body.fileExtension || file.originalname.split(".").pop() || "mp4";
    const fileName = `${uid}-${Date.now()}.${fileExtension}`;

    // Upload to HF raw dataset repo
    const inputPath = await uploadToRawDataset(file.buffer, uid, fileName);

    const videoId = fileName.split(".")[0];

    return res.status(200).json({
      videoId,
      inputPath,
      inputFileName: fileName,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).send("Internal Server Error: Upload failed");
  }
});

app.post("/process", verifyFirebaseToken, async (req, res) => {
  try {
    const user = (req as any).user;
    const { inputPath, inputFileName, videoId, title, description } = req.body;

    if (!inputPath || !inputFileName || !videoId) {
      return res.status(400).send("Bad Request: Missing required fields");
    }

    const uid = videoId.split("-")[0];

    // Verify user owns this video
    if (uid !== user.uid) {
      return res.status(403).send("Forbidden: You do not own this video");
    }

    // Check if video is new (idempotency check)
    if (!(await isVideoNew(videoId))) {
      return res.status(200).json({
        message: "Video already processed",
        processedFileName: `processed-${inputFileName}`,
      });
    }

    // Set status to processing
    await setVideo(videoId, {
      id: videoId,
      uid,
      status: "processing",
      title,
      description,
    });

    const outputFileName = `processed-${inputFileName}`;

    // Download raw video from dataset repo
    await downloadRawVideo(inputPath, inputFileName);

    // Convert the video to 360p
    try {
      await convertVideo(inputFileName, outputFileName);
    } catch (err) {
      await Promise.all([deleteRawVideo(inputFileName), deleteProcessedVideo(outputFileName)]);
      console.error(err);
      return res.status(500).send("Internal Server Error: video processing failed.");
    }

    // Upload processed video to public dataset repo
    await uploadProcessedVideo(outputFileName, uid);

    // Update Firestore
    await setVideo(videoId, {
      status: "processed",
      filename: outputFileName,
    });

    // Cleanup: delete local temp files and raw file from dataset
    await Promise.all([deleteRawVideo(inputFileName), deleteProcessedVideo(outputFileName), deleteRawVideoFromDataset(inputPath)]);

    return res.status(200).json({ processedFileName: outputFileName });
  } catch (error) {
    console.error("Process error:", error);
    return res.status(500).send("Internal Server Error: Processing failed");
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Video processing service listening at https://localhost:${port}`);
});

