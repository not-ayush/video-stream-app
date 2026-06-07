/**
 * Creates the local directories for raw and processed videos.
 */
export declare function setupDirectories(): void;
/**
 * @param rawVideoName - The name of the file to convert from {@link localRawVideoPath}
 * @param processedVideoName - The name of the file to conver to {@link localProcessedVideoPath}
 * @returns A promise that resolves when the video is processed
 */
export declare function convertVideo(rawVideoName: string, processedVideoName: string): Promise<void>;
/**
 * @param fileName - The name of the file to download from the
 * {@link rawVideoBucketName} bucket into the {@link localRawVideoPath} folder.
 * @returns A promise that resolves when the file is downloaded.
 */
export declare function downloadRawVideo(fileName: string): Promise<void>;
/**
 * @param fileName - The name of the file to upload from the
 * {@link localProcessedVideoPath} folder into the {@link processedVideoBucketName} bucket.
 * @returns A promise that resolves when the file is uploaded.
 */
export declare function uploadProcessedVideo(fileName: string): Promise<void>;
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
