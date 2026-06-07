"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupDirectories = setupDirectories;
exports.convertVideo = convertVideo;
exports.uploadToRawDataset = uploadToRawDataset;
exports.downloadRawVideo = downloadRawVideo;
exports.uploadProcessedVideo = uploadProcessedVideo;
exports.deleteRawVideoFromDataset = deleteRawVideoFromDataset;
exports.deleteRawVideo = deleteRawVideo;
exports.deleteProcessedVideo = deleteProcessedVideo;
const hub_1 = require("@huggingface/hub");
const fs_1 = __importDefault(require("fs"));
const fluent_ffmpeg_1 = __importDefault(require("fluent-ffmpeg"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const localRawVideoPath = "./raw-videos";
const localProcessedVideoPath = "./processed-videos";
function getHfToken() {
    const token = process.env.HF_TOKEN;
    if (!token) {
        throw new Error("HF_TOKEN environment variable is required");
    }
    return token;
}
function getRawDatasetRepo() {
    const repo = process.env.RAW_DATASET_REPO;
    if (!repo) {
        throw new Error("RAW_DATASET_REPO environment variable is required");
    }
    return repo;
}
function getProcessedDatasetRepo() {
    const repo = process.env.PROCESSED_DATASET_REPO;
    if (!repo) {
        throw new Error("PROCESSED_DATASET_REPO environment variable is required");
    }
    return repo;
}
/**
 * Creates the local directories for raw and processed videos.
 */
function setupDirectories() {
    ensureDirectoryExistence(localRawVideoPath);
    ensureDirectoryExistence(localProcessedVideoPath);
}
/**
 * @param rawVideoName - The name of the file to convert from {@link localRawVideoPath}
 * @param processedVideoName - The name of the file to convert to {@link localProcessedVideoPath}
 * @returns A promise that resolves when the video is processed
 */
function convertVideo(rawVideoName, processedVideoName) {
    return new Promise((resolve, reject) => {
        (0, fluent_ffmpeg_1.default)(`${localRawVideoPath}/${rawVideoName}`)
            .outputOptions("-vf", "scale=-1:360,  pad=ceil(iw/2)*2:ceil(ih/2)*2") // 360p
            .on("end", () => {
            console.log("Video processing finished successfully.");
            resolve();
        })
            .on("error", (err) => {
            console.log(`An error occurred: ${err.message}`);
            reject(err);
        })
            .save(`${localProcessedVideoPath}/${processedVideoName}`);
    });
}
/**
 * Upload a file to HF raw dataset repo
 * @param file - File buffer
 * @param uid - User ID
 * @param fileName - File name
 * @returns Path in the dataset repo
 */
async function uploadToRawDataset(file, uid, fileName) {
    const path = `raw/${uid}/${fileName}`;
    const hfToken = getHfToken();
    const rawDatasetRepo = getRawDatasetRepo();
    await (0, hub_1.uploadFile)({
        credentials: { accessToken: hfToken },
        repo: rawDatasetRepo,
        file: {
            path,
            content: new Blob([file]),
        },
    });
    console.log(`File uploaded to ${rawDatasetRepo}/${path}`);
    return path;
}
/**
 * @param path - The path in the raw dataset repo (e.g., "raw/{uid}/{fileName}")
 * @param localFileName - The local file name to save as
 * @returns A promise that resolves when the file is downloaded.
 */
async function downloadRawVideo(path, localFileName) {
    const hfToken = getHfToken();
    const rawDatasetRepo = getRawDatasetRepo();
    // Use direct URL download since downloadFile may not be available in older versions
    const url = `https://huggingface.co/${rawDatasetRepo}/resolve/main/${path}`;
    const response = await fetch(url, {
        headers: {
            Authorization: `Bearer ${hfToken}`,
        },
    });
    if (!response.ok) {
        throw new Error(`Failed to download file from ${path}: ${response.statusText}`);
    }
    const buffer = await response.arrayBuffer();
    await fs_1.default.promises.writeFile(`${localRawVideoPath}/${localFileName}`, Buffer.from(buffer));
    console.log(`${rawDatasetRepo}/${path} downloaded to ${localRawVideoPath}/${localFileName}.`);
}
/**
 * @param fileName - The name of the file to upload from the
 * {@link localProcessedVideoPath} folder into the processed dataset repo.
 * @param uid - User ID for organizing files
 * @returns A promise that resolves when the file is uploaded.
 */
async function uploadProcessedVideo(fileName, uid) {
    const path = `processed/${uid}/${fileName}`;
    const localPath = `${localProcessedVideoPath}/${fileName}`;
    const hfToken = getHfToken();
    const processedDatasetRepo = getProcessedDatasetRepo();
    const fileContent = await fs_1.default.promises.readFile(localPath);
    await (0, hub_1.uploadFile)({
        credentials: { accessToken: hfToken },
        repo: processedDatasetRepo,
        file: {
            path,
            content: new Blob([fileContent]),
        },
    });
    console.log(`${localPath} uploaded to ${processedDatasetRepo}/${path}.`);
}
/**
 * Delete a file from the raw dataset repo
 * @param path - The path in the dataset repo
 */
async function deleteRawVideoFromDataset(path) {
    const hfToken = getHfToken();
    const rawDatasetRepo = getRawDatasetRepo();
    try {
        await (0, hub_1.deleteFile)({
            credentials: { accessToken: hfToken },
            repo: rawDatasetRepo,
            path,
        });
        console.log(`Deleted ${path} from ${rawDatasetRepo}`);
    }
    catch (error) {
        console.log(`Failed to delete ${path} from dataset, may not exist:`, error);
    }
}
/**
 * @param fileName - The name of the file to delete from the
 * {@link localRawVideoPath} folder.
 * @returns A promise that resolves when the file is deleted.
 */
function deleteRawVideo(fileName) {
    return deleteLocalFile(`${localRawVideoPath}/${fileName}`);
}
/**
 * @param fileName - The name of the file to delete from the
 * {@link localProcessedVideoPath} folder.
 * @returns A promise that resolves when the file is deleted.
 */
function deleteProcessedVideo(fileName) {
    return deleteLocalFile(`${localProcessedVideoPath}/${fileName}`);
}
/**
 * @param filePath - The path of the file to delete.
 * @returns A promise that resolves when the file is deleted.
 */
function deleteLocalFile(filePath) {
    return new Promise((resolve, reject) => {
        if (fs_1.default.existsSync(filePath)) {
            fs_1.default.unlink(filePath, (err) => {
                if (err) {
                    console.log(`Failed to delete file at ${filePath}.`, err);
                    reject(err);
                }
                else {
                    console.log(`File deleted at ${filePath}.`);
                    resolve();
                }
            });
        }
        else {
            console.log(`File not found at ${filePath}, skipping the delete.`);
            resolve();
        }
    });
}
/**
 * Ensures a directory exists, creating it if necessary.
 * @param {string} dirPath - The directory path to check.
 */
function ensureDirectoryExistence(dirPath) {
    if (!fs_1.default.existsSync(dirPath)) {
        fs_1.default.mkdirSync(dirPath, { recursive: true });
        console.log(`Created directory at ${dirPath}.`);
    }
}
