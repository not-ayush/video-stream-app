import { uploadFile, deleteFile as hfDeleteFile } from "@huggingface/hub";
import fs from "fs";
import ffmpeg from "fluent-ffmpeg";
import dotenv from "dotenv";
dotenv.config();

const localRawVideoPath = "./raw-videos";
const localProcessedVideoPath = "./processed-videos";

function getHfToken(): string {
  const token = process.env.HF_TOKEN;
  if (!token) {
    throw new Error("HF_TOKEN environment variable is required");
  }
  return token;
}

function getRawDatasetRepo(): string {
  const repo = process.env.RAW_DATASET_REPO;
  if (!repo) {
    throw new Error("RAW_DATASET_REPO environment variable is required");
  }
  return repo;
}

function getProcessedDatasetRepo(): string {
  const repo = process.env.PROCESSED_DATASET_REPO;
  if (!repo) {
    throw new Error("PROCESSED_DATASET_REPO environment variable is required");
  }
  return repo;
}

/**
 * Creates the local directories for raw and processed videos.
 */
export function setupDirectories() {
  ensureDirectoryExistence(localRawVideoPath);
  ensureDirectoryExistence(localProcessedVideoPath);
}

/**
 * @param rawVideoName - The name of the file to convert from {@link localRawVideoPath}
 * @param processedVideoName - The name of the file to convert to {@link localProcessedVideoPath}
 * @returns A promise that resolves when the video is processed
 */
export function convertVideo(rawVideoName: string, processedVideoName: string) {
  return new Promise<void>((resolve, reject) => {
    ffmpeg(`${localRawVideoPath}/${rawVideoName}`)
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
export async function uploadToRawDataset(file: Buffer, uid: string, fileName: string): Promise<string> {
  const path = `raw/${uid}/${fileName}`;
  const hfToken = getHfToken();
  const rawDatasetRepo = getRawDatasetRepo();

  await uploadFile({
    credentials: { accessToken: hfToken },
    repo: rawDatasetRepo,
    file: {
      path,
      content: new Blob([file as unknown as BlobPart]),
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
export async function downloadRawVideo(path: string, localFileName: string) {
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
  await fs.promises.writeFile(`${localRawVideoPath}/${localFileName}`, Buffer.from(buffer));

  console.log(`${rawDatasetRepo}/${path} downloaded to ${localRawVideoPath}/${localFileName}.`);
}

/**
 * @param fileName - The name of the file to upload from the
 * {@link localProcessedVideoPath} folder into the processed dataset repo.
 * @param uid - User ID for organizing files
 * @returns A promise that resolves when the file is uploaded.
 */
export async function uploadProcessedVideo(fileName: string, uid: string) {
  const path = `processed/${uid}/${fileName}`;
  const localPath = `${localProcessedVideoPath}/${fileName}`;
  const hfToken = getHfToken();
  const processedDatasetRepo = getProcessedDatasetRepo();

  const fileContent = await fs.promises.readFile(localPath);

  await uploadFile({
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
export async function deleteRawVideoFromDataset(path: string) {
  const hfToken = getHfToken();
  const rawDatasetRepo = getRawDatasetRepo();
  try {
    await hfDeleteFile({
      credentials: { accessToken: hfToken },
      repo: rawDatasetRepo,
      path,
    });
    console.log(`Deleted ${path} from ${rawDatasetRepo}`);
  } catch (error) {
    console.log(`Failed to delete ${path} from dataset, may not exist:`, error);
  }
}

/**
 * @param fileName - The name of the file to delete from the
 * {@link localRawVideoPath} folder.
 * @returns A promise that resolves when the file is deleted.
 */
export function deleteRawVideo(fileName: string) {
  return deleteLocalFile(`${localRawVideoPath}/${fileName}`);
}

/**
 * @param fileName - The name of the file to delete from the
 * {@link localProcessedVideoPath} folder.
 * @returns A promise that resolves when the file is deleted.
 */
export function deleteProcessedVideo(fileName: string) {
  return deleteLocalFile(`${localProcessedVideoPath}/${fileName}`);
}

/**
 * @param filePath - The path of the file to delete.
 * @returns A promise that resolves when the file is deleted.
 */
function deleteLocalFile(filePath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(filePath)) {
      fs.unlink(filePath, (err) => {
        if (err) {
          console.log(`Failed to delete file at ${filePath}.`, err);
          reject(err);
        } else {
          console.log(`File deleted at ${filePath}.`);
          resolve();
        }
      });
    } else {
      console.log(`File not found at ${filePath}, skipping the delete.`);
      resolve();
    }
  });
}

/**
 * Ensures a directory exists, creating it if necessary.
 * @param {string} dirPath - The directory path to check.
 */
function ensureDirectoryExistence(dirPath: string) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`Created directory at ${dirPath}.`);
  }
}

