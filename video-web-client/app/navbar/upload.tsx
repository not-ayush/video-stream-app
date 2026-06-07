'use client';

import { uploadVideo, processVideo } from "../firebase/functions";

export default function Upload() {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.item(0);
    if (file) {
      handleUpload(file);
    }
  };

  const handleUpload = async (file: File) => {
    try {
      const uploadResponse = await uploadVideo(file);
      console.log('Upload response:', uploadResponse);

      const processResponse = await processVideo(
        uploadResponse.videoId,
        uploadResponse.inputPath,
        uploadResponse.inputFileName
      );
      console.log('Process response:', processResponse);

      alert(`Video uploaded and processing started! Video ID: ${uploadResponse.videoId}`);
    } catch (error) {
      console.error('Upload/process error:', error);
      alert(`Failed to upload/process file: ${error}`);
    }
  };

  return (
    <>
      <input
        id="upload"
        type="file"
        accept="video/*"
        onChange={handleFileChange}
        className="sr-only"
      />
      <label
        htmlFor="upload"
        className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-text-primary bg-background-elevated border border-border-subtle rounded hover:bg-teal/20 hover:border-teal cursor-pointer transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <span className="hidden sm:inline">Upload</span>
      </label>
    </>
  );
}