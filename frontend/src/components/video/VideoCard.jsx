import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'

function formatCount(n) {
  if (!n) return ''
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`
  return String(n)
}

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const days = Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000)
  if (days < 1)   return 'Today'
  if (days < 7)   return `${days}d ago`
  if (days < 30)  return `${Math.floor(days / 7)}w ago`
  if (days < 365) return `${Math.floor(days / 30)}mo ago`
  return `${Math.floor(days / 365)}y ago`
}

function VideoCard({ video, categorySlug = '', topicSlug = '' }) {
  const { youtubeId, title, thumbnail, channelName, duration, viewCount, publishedAt } = video

  const watchUrl = categorySlug && topicSlug
    ? `/watch/${youtubeId}?category=${categorySlug}&topic=${topicSlug}`
    : `/watch/${youtubeId}`

  return (
    <Link
      to={watchUrl}
      className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-gray-100 overflow-hidden">
        <img
          src={thumbnail}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {duration && (
          <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-medium px-1.5 py-0.5 rounded">
            {duration}
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-1 flex-1">
        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug">
          {title}
        </h3>
        <p className="text-xs text-gray-500 truncate">{channelName}</p>
        <div className="flex items-center gap-1.5 mt-auto pt-1 text-xs text-gray-400">
          {viewCount > 0 && (
            <>
              <Eye size={11} />
              <span>{formatCount(viewCount)} views</span>
              <span>·</span>
            </>
          )}
          <span>{timeAgo(publishedAt)}</span>
        </div>
      </div>
    </Link>
  )
}

export default VideoCard
