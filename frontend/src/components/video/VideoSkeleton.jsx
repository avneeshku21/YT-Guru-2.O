function VideoSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-slate-700 animate-pulse">
      <div className="aspect-video bg-gray-200 dark:bg-slate-700" />
      <div className="p-3 space-y-2">
        <div className="h-3.5 bg-gray-200 dark:bg-slate-700 rounded w-full" />
        <div className="h-3.5 bg-gray-200 dark:bg-slate-700 rounded w-4/5" />
        <div className="h-3 bg-gray-100 dark:bg-slate-700/60 rounded w-1/2 mt-1" />
        <div className="h-3 bg-gray-100 dark:bg-slate-700/60 rounded w-1/3" />
      </div>
    </div>
  )
}

export function VideoGridSkeleton({ count = 12 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: count }, (_, i) => <VideoSkeleton key={i} />)}
    </div>
  )
}

export default VideoSkeleton
