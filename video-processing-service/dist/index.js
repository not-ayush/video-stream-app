"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const multer_1 = __importDefault(require("multer"));
const hf_storage_1 = require("./hf-storage");
const firestore_1 = require("./firestore");
const auth_1 = require("firebase-admin/auth");
(0, hf_storage_1.setupDirectories)();
const app = (0, express_1.default)();
app.use(express_1.default.json());
const upload = (0, multer_1.default)({ storage: multer_1.default.memoryStorage() });
// Middleware to verify Firebase ID token
async function verifyFirebaseToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).send("Unauthorized: Missing or invalid Authorization header");
    }
    const idToken = authHeader.split("Bearer ")[1];
    try {
        const decodedToken = await (0, auth_1.getAuth)().verifyIdToken(idToken);
        req.user = decodedToken;
        next();
    }
    catch (error) {
        console.error("Error verifying token:", error);
        return res.status(401).send("Unauthorized: Invalid token");
    }
}
app.post("/upload", verifyFirebaseToken, upload.single("file"), async (req, res) => {
    try {
        const file = req.file;
        const user = req.user;
        const uid = user.uid;
        if (!file) {
            return res.status(400).send("Bad Request: No file provided");
        }
        const fileExtension = req.body.fileExtension || file.originalname.split(".").pop() || "mp4";
        const fileName = `${uid}-${Date.now()}.${fileExtension}`;
        // Upload to HF raw dataset repo
        const inputPath = await (0, hf_storage_1.uploadToRawDataset)(file.buffer, uid, fileName);
        const videoId = fileName.split(".")[0];
        return res.status(200).json({
            videoId,
            inputPath,
            inputFileName: fileName,
        });
    }
    catch (error) {
        console.error("Upload error:", error);
        return res.status(500).send("Internal Server Error: Upload failed");
    }
});
app.post("/process", verifyFirebaseToken, async (req, res) => {
    try {
        const user = req.user;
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
        if (!(await (0, firestore_1.isVideoNew)(videoId))) {
            return res.status(200).json({
                message: "Video already processed",
                processedFileName: `processed-${inputFileName}`,
            });
        }
        // Set status to processing
        await (0, firestore_1.setVideo)(videoId, {
            id: videoId,
            uid,
            status: "processing",
            title,
            description,
        });
        const outputFileName = `processed-${inputFileName}`;
        // Download raw video from dataset repo
        await (0, hf_storage_1.downloadRawVideo)(inputPath, inputFileName);
        // Convert the video to 360p
        try {
            await (0, hf_storage_1.convertVideo)(inputFileName, outputFileName);
        }
        catch (err) {
            await Promise.all([(0, hf_storage_1.deleteRawVideo)(inputFileName), (0, hf_storage_1.deleteProcessedVideo)(outputFileName)]);
            console.error(err);
            return res.status(500).send("Internal Server Error: video processing failed.");
        }
        // Upload processed video to public dataset repo
        await (0, hf_storage_1.uploadProcessedVideo)(outputFileName, uid);
        // Update Firestore
        await (0, firestore_1.setVideo)(videoId, {
            status: "processed",
            filename: outputFileName,
        });
        // Cleanup: delete local temp files and raw file from dataset
        await Promise.all([(0, hf_storage_1.deleteRawVideo)(inputFileName), (0, hf_storage_1.deleteProcessedVideo)(outputFileName), (0, hf_storage_1.deleteRawVideoFromDataset)(inputPath)]);
        return res.status(200).json({ processedFileName: outputFileName });
    }
    catch (error) {
        console.error("Process error:", error);
        return res.status(500).send("Internal Server Error: Processing failed");
    }
});
const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Video processing service listening at https://localhost:${port}`);
});
