'use client';

import { getVideos } from './firebase/functions'
import VideoCard from './videocard/videocard'
import { useEffect, useState } from 'react'

export default function Home() {
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const videoList = await getVideos();
        setVideos(videoList);
      } catch (error) {
        console.error('Error fetching videos:', error);
        setVideos([]);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <div className="text-text-secondary">Loading videos...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Hero section with gradient background */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-teal/10 via-transparent to-emerald-500/5 pointer-events-none" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative max-w-7xl mx-auto px-6 py-12">
          {/* Page Header */}
          <div className="mb-10 text-center">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent mb-3">
              Discover Videos
            </h1>
            <p className="text-text-secondary text-lg">Stream your favorite content</p>
          </div>

          {/* Video Grid */}
          {videos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {videos.map((video) => (
                <VideoCard key={video.id} {...video} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24">
              <div className="relative mb-6">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-teal/20 to-emerald-500/20 flex items-center justify-center">
                  <svg className="w-12 h-12 text-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="absolute -inset-1 bg-gradient-to-r from-teal/20 to-emerald-500/20 rounded-2xl blur opacity-50" />
              </div>
              <h2 className="text-2xl font-semibold text-text-primary mb-3">No videos yet</h2>
              <p className="text-text-secondary text-center max-w-md">
                Be the first to share something amazing. Upload a video to get started!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}