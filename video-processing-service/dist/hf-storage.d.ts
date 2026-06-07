/**
 * Creates the local directories for raw and processed videos.
 */
export declare function setupDirectories(): void;
/**
 * @param rawVideoName - The name of the file to convert from {@link localRawVideoPath}
 * @param processedVideoName - The name of the file to convert to {@link localProcessedVideoPath}
 * @returns A promise that resolves when the video is processed
 */
export declare function convertVideo(rawVideoName: string, processedVideoName: string): Promise<void>;
/**
 * Upload a file to HF raw dataset repo
 * @param file - File buffer
 * @param uid - User ID
 * @param fileName - File name
 * @returns Path in the dataset repo
 */
export declare function uploadToRawDataset(file: Buffer, uid: string, fileName: string): Promise<string>;
/**
 * @param path - The path in the raw dataset repo (e.g., "raw/{uid}/{fileName}")
 * @param localFileName - The local file name to save as
 * @returns A promise that resolves when the file is downloaded.
 */
export declare function downloadRawVideo(path: string, localFileName: string): Promise<void>;
/**
 * @param fileName - The name of the file to upload from the
 * {@link localProcessedVideoPath} folder into the processed dataset repo.
 * @param uid - User ID for organizing files
 * @returns A promise that resolves when the file is uploaded.
 */
export declare function uploadProcessedVideo(fileName: string, uid: string): Promise<void>;
/**
 * Delete a file from the raw dataset repo
 * @param path - The path in the dataset repo
 */
export declare function deleteRawVideoFromDataset(path: string): Promise<void>;
/**
 * @param fileName - The name of the file to delete from the
 * {@link localRawVideoPath} folder.
 * @returns A promise that resolves when the file is deleted.
 */
export declare function deleteRawVideo(fileName: string): Promise<void>;
/**
 * @param fileName - The name of the file to delete from the
 * {@link localProcessedVideoPath} folder.
 * @returns A promise that resolves when the file is deleted.
 */
export declare function deleteProcessedVideo(fileName: string): Promise<void>;
