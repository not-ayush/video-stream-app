export interface Video {
    id?: string;
    uid?: string;
    filename?: string;
    status?: "processing" | "processed";
    title?: string;
    description?: string;
}
export declare function setVideo(videoId: string, video: Video): Promise<FirebaseFirestore.WriteResult>;
export declare function isVideoNew(videoId: string): Promise<boolean>;
