# VideoStream

A full-stack YouTube clone built with Next.js, Firebase, and a custom video processing service.

## Core Features

- **User Authentication:** Sign in with Google.
- **Video Upload:** Authenticated users can upload videos.
- **Video Transcoding:** Uploaded videos are automatically transcoded to 360p.
- **Video Playback:** View a list of videos and watch them.

## Tech Stack

| Layer              | Technology                           |
| :----------------- | :----------------------------------- |
| **Frontend**       | Next.js 13, Tailwind CSS, TypeScript |
| **API / Backend**  | Next.js API Routes (Node.js)         |
| **Processing**     | Express.js, FFmpeg, Multer           |
| **Database**       | Firebase Firestore                   |
| **Authentication** | Firebase Auth (Google OAuth)         |
| **Storage / CDN**  | Hugging Face Hub (Datasets)          |

> **Note:** This project was originally built with Google Cloud Storage and Cloud Run. It has been migrated to HuggingFace infrastructure.

## Architecture Overview

The application is composed of three main services:

1.  **Web Client (`video-web-client`):** A Next.js application for the user interface. It handles user authentication, video upload, and playback.
2.  **Video Processing Service (`video-processing-service`):** An Express.js service that handles video transcoding with FFmpeg and storage management on Hugging Face Hub.
3.  **Video API Service (`video-api-service`):** Firebase Functions that provide an API for managing video metadata and user information in Firestore.

### Workflow

1.  **Authentication:** A user signs in on the web client using Google OAuth. A Firebase Function is triggered to create a user profile in Firestore.
2.  **Upload:** The user uploads a video file through the web client. The file is sent to the Video Processing Service.
3.  **Storage:** The processing service stores the raw video in a private Hugging Face Dataset.
4.  **Processing:** The web client then sends a request to the processing service to start transcoding. The service transcodes the video to 360p using FFmpeg, uploads the processed video to a public Hugging Face Dataset, and updates the video's metadata in Firestore.
5.  **Playback:** The home page fetches the list of processed videos from the API service. Users can then watch the videos, which are streamed from the Hugging Face CDN.

## Future Improvements

- Asynchronous video processing using a job queue.
- Support for multiple video quality levels (e.g., 720p, 1080p).
- Allow users to add titles and descriptions during upload.
- Implement user subscriptions and channels.
- Add video search and filtering.
- Unit and integration tests.

## References

- [Neetcode's Full Stack Development course](https://neetcode.io/courses/full-stack-dev/0)
- [Firebase Auth Documentation](https://firebase.google.com/docs/auth)
- [HuggingFace Hub Documentation](https://huggingface.co/docs/hub/index)
- [FFmpeg Documentation](https://ffmpeg.org/documentation.html)

