import { Video } from '../firebase/functions'
import Link from 'next/link'

export default function VideoCard({ filename, id, title, description }: Video) {
  return (
    <Link href={`/watch?v=${filename}`} className="group block">
      <article className="relative bg-gradient-to-br from-background-secondary to-background-elevated rounded-2xl overflow-hidden border border-border-subtle/50 hover:border-teal/30 transition-all duration-300 hover:shadow-xl hover:shadow-teal/5 hover:-translate-y-1">
        {/* Thumbnail */}
        <div className="relative aspect-video bg-background-elevated overflow-hidden">
          <img
            src="/thumbnail.png"
            alt={title || "Video thumbnail"}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {/* Gradient overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          {/* Play button overlay */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
            <div className="w-14 h-14 rounded-full bg-teal/90 backdrop-blur-sm flex items-center justify-center shadow-lg shadow-teal/30 transform scale-75 group-hover:scale-100 transition-transform duration-300">
              <svg className="w-6 h-6 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="text-text-primary font-semibold text-base leading-snug line-clamp-2 group-hover:text-teal transition-colors duration-200">
            {title || "Untitled Video"}
          </h3>
          {description && (
            <p className="text-text-secondary text-sm mt-2 line-clamp-2">
              {description}
            </p>
          )}
        </div>

        {/* Accent glow effect */}
        <div className="absolute -bottom-px left-0 right-0 h-px bg-gradient-to-r from-transparent via-teal/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </article>
    </Link>
  );
}
