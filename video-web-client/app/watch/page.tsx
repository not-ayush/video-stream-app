'use client';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function Watch() {
  const processedDatasetRepo = process.env.NEXT_PUBLIC_PROCESSED_DATASET_REPO || 'datasets/not-ayush/videos-store-processed';
  const videoSrc = useSearchParams().get('v');

  // Extract UID from filename (format: processed-{uid}-{timestamp}.{ext})
  let videoUrl = '';
  if (videoSrc) {
    const parts = videoSrc.split('-');
    if (parts.length >= 3 && parts[0] === 'processed') {
      const uid = parts[1];
      videoUrl = `https://huggingface.co/${processedDatasetRepo}/resolve/main/processed/${uid}/${videoSrc}`;
    }
  }

  // Mock data for demo
  const videoTitle = "Video Title";
  const channelName = "VideoStream Channel";
  const views = "12,345";
  const uploadDate = "Apr 5, 2026";
  const description = "This is a video uploaded to VideoStream. Watch and enjoy!";

  return (
    <div className="min-h-screen bg-background-primary">
      <div className="max-w-[1800px] mx-auto px-4 lg:px-6 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Video Player */}
            <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
              {videoUrl ? (
                <video
                  controls
                  src={videoUrl}
                  className="w-full h-full object-contain"
                  autoPlay={false}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <svg className="w-16 h-16 text-text-muted mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-text-secondary">Invalid or missing video</p>
                    <Link href="/" className="mt-4 inline-block text-teal hover:underline">
                      ← Back to Home
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Video Info */}
            <div className="mt-4">
              <h1 className="text-xl font-semibold text-text-primary">{videoTitle}</h1>

              <div className="flex flex-wrap items-center justify-between mt-3 gap-4">
                <div className="flex items-center gap-4">
                  {/* Channel */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-teal flex items-center justify-center">
                      <span className="text-white font-semibold">V</span>
                    </div>
                    <div>
                      <p className="text-text-primary font-medium text-sm">{channelName}</p>
                      <p className="text-text-muted text-xs">1.2K subscribers</p>
                    </div>
                  </div>

                  {/* Subscribe Button */}
                  <button className="px-4 py-2 bg-teal text-white font-medium text-sm rounded hover:bg-teal-hover transition-colors focus:outline-none focus:ring-2 focus:ring-teal focus:ring-offset-2 focus:ring-offset-background-primary">
                    Subscribe
                  </button>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-2 px-4 py-2 bg-background-elevated text-text-primary rounded hover:bg-background-secondary transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                    </svg>
                    <span className="text-sm font-medium">Like</span>
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 bg-background-elevated text-text-primary rounded hover:bg-background-secondary transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                    </svg>
                    <span className="text-sm font-medium">Share</span>
                  </button>
                </div>
              </div>

              {/* Description */}
              <div className="mt-4 p-4 bg-background-elevated rounded-lg">
                <div className="flex gap-2 text-sm text-text-secondary mb-2">
                  <span>{views} views</span>
                  <span>•</span>
                  <span>{uploadDate}</span>
                </div>
                <p className="text-text-primary text-sm">{description}</p>
              </div>

              {/* Comments Section */}
              <div className="mt-6">
                <h2 className="text-lg font-semibold text-text-primary mb-4">Comments</h2>

                {/* Comment Input */}
                <div className="flex gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-background-elevated flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Add a comment..."
                      className="w-full bg-transparent border-b border-border-subtle text-text-primary py-2 focus:outline-none focus:border-teal transition-colors placeholder-text-muted"
                    />
                  </div>
                </div>

                {/* No Comments Placeholder */}
                <div className="text-center py-8">
                  <p className="text-text-secondary">No comments yet. Be the first to comment!</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Recommended Videos */}
          <aside className="w-full lg:w-96 flex-shrink-0">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Recommended</h2>
            <div className="space-y-3">
              {/* Placeholder recommended videos */}
              {[1, 2, 3, 4, 5].map((i) => (
                <Link href="/" key={i} className="flex gap-3 group">
                  <div className="w-40 flex-shrink-0 aspect-video bg-background-elevated rounded overflow-hidden">
                    <img
                      src="/thumbnail.png"
                      alt="Recommended video"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-text-primary text-sm font-medium line-clamp-2 group-hover:text-teal transition-colors">
                      Recommended Video {i}
                    </h3>
                    <p className="text-text-secondary text-xs mt-1">VideoStream Channel</p>
                    <p className="text-text-muted text-xs">
                      {Math.floor(Math.random() * 100)}K views • {Math.floor(Math.random() * 30) + 1} days ago
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
  