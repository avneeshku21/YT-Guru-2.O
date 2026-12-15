import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { LogOut, AlertCircle, SearchX, Wifi, BookOpen } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { videoService } from '../../services/videoService'
import Logo from '../../components/Logo'
import ThemeToggle from '../../components/ThemeToggle'
import CategoryFilter from '../../components/video/CategoryFilter'
import TopicSelector from '../../components/video/TopicSelector'
import VideoCard from '../../components/video/VideoCard'
import { VideoGridSkeleton } from '../../components/video/VideoSkeleton'

function TopNav({ onLogout }) {
  return (
    <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <Link to="/dashboard"><Logo size="sm" /></Link>
        <nav className="hidden sm:flex items-center gap-1 text-sm font-medium">
          <Link to="/dashboard" className="px-3 py-1.5 text-gray-500 dark:text-slate-400 hover:text-[#0866D9] rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">Dashboard</Link>
          <span className="px-3 py-1.5 text-[#0866D9] bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400 rounded-lg">Explore</span>
        </nav>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button onClick={onLogout} className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors cursor-pointer">
            <LogOut size={15} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  )
}

function WelcomeBanner() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
      <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
        <BookOpen size={28} className="text-[#0866D9]" />
      </div>
      <div>
        <p className="text-lg font-semibold text-gray-800 dark:text-slate-200">Start Learning</p>
        <p className="text-sm text-gray-400 dark:text-slate-500 mt-1 max-w-sm">
          Select a category above, then choose a topic to discover curated educational videos.
        </p>
      </div>
    </div>
  )
}

function TopicPrompt({ categoryName }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
      <p className="text-sm font-medium text-gray-600 dark:text-slate-300">
        Choose a topic in <span className="text-[#0866D9] dark:text-blue-400 font-semibold">{categoryName}</span> to load videos.
      </p>
    </div>
  )
}

function EmptyState({ topic }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
      <SearchX size={40} className="text-gray-300 dark:text-slate-600" />
      <p className="text-lg font-semibold text-gray-700 dark:text-slate-300">No results found</p>
      <p className="text-sm text-gray-400 dark:text-slate-500 max-w-sm">
        No educational videos were found for &quot;{topic}&quot;. Try another topic.
      </p>
    </div>
  )
}

function ErrorState({ message, onRetry }) {
  const isQuota = message?.toLowerCase().includes('quota')
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
      {isQuota ? <Wifi size={40} className="text-amber-400" /> : <AlertCircle size={40} className="text-red-400" />}
      <p className="text-lg font-semibold text-gray-700 dark:text-slate-300">{isQuota ? 'Daily quota reached' : 'Something went wrong'}</p>
      <p className="text-sm text-gray-400 dark:text-slate-500 max-w-sm">{message}</p>
      {!isQuota && <button onClick={onRetry} className="mt-2 px-4 py-2 bg-[#0866D9] text-white text-sm rounded-xl hover:bg-[#0752b0] cursor-pointer">Try Again</button>}
    </div>
  )
}

function Explore() {
  const { logout } = useAuth()
  const navigate   = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [categories,    setCategories]    = useState([])
  const [category,      setCategory]      = useState(searchParams.get('category') || '')
  const [topic,         setTopic]         = useState(searchParams.get('topic')    || '')
  const [videos,        setVideos]        = useState([])
  const [nextPageToken, setNextPageToken] = useState(null)
  const [loading,       setLoading]       = useState(false)
  const [loadingMore,   setLoadingMore]   = useState(false)
  const [error,         setError]         = useState(null)
  const [fetched,       setFetched]       = useState(false)

  useEffect(() => {
    videoService.getCategories().then(setCategories).catch(() => {})
  }, [])

  const fetchVideos = useCallback(async (cat, top, token = '') => {
    setLoading(true)
    setError(null)
    setFetched(false)
    try {
      const result = await videoService.search({ category: cat, topic: top, pageToken: token })
      setVideos(result.videos || [])
      setNextPageToken(result.nextPageToken || null)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load videos. Please try again.')
      setVideos([])
    } finally {
      setLoading(false)
      setFetched(true)
    }
  }, [])

  useEffect(() => {
    const params = {}
    if (category) params.category = category
    if (topic)    params.topic    = topic
    setSearchParams(params, { replace: true })

    if (category && topic) fetchVideos(category, topic)
  }, [category, topic, fetchVideos, setSearchParams])

  const handleCategory = (slug) => {
    setCategory(slug)
    setTopic('')
    setVideos([])
    setFetched(false)
    setError(null)
  }

  const handleTopic = (slug) => {
    setTopic(slug)
    setVideos([])
    setFetched(false)
  }

  const handleLoadMore = async () => {
    if (!nextPageToken || loadingMore) return
    setLoadingMore(true)
    try {
      const result = await videoService.search({ category, topic, pageToken: nextPageToken })
      setVideos((prev) => [...prev, ...(result.videos || [])])
      setNextPageToken(result.nextPageToken || null)
    } catch { /* silent */ }
    finally { setLoadingMore(false) }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const activeCategory = categories.find((c) => c.slug === category)
  const topics         = activeCategory?.topics || []
  const activeTopic    = topics.find((t) => t.slug === topic)

  return (
    <div className="min-h-screen bg-[#f5f7fa] dark:bg-slate-900">
      <TopNav onLogout={handleLogout} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-4">

        {/* Step 1 – Category selection */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-3">
            Select a Category
          </p>
          <CategoryFilter categories={categories} selected={category} onChange={handleCategory} />
        </div>

        {/* Step 2 – Topic selection (shown when category is active) */}
        {category && topics.length > 0 && (
          <TopicSelector topics={topics} selected={topic} onChange={handleTopic} />
        )}

        {/* Step 3 – Results */}
        {!category ? (
          <WelcomeBanner />
        ) : !topic ? (
          <TopicPrompt categoryName={activeCategory?.name || category} />
        ) : loading ? (
          <VideoGridSkeleton count={12} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchVideos(category, topic)} />
        ) : fetched && videos.length === 0 ? (
          <EmptyState topic={activeTopic?.name || topic} />
        ) : fetched ? (
          <>
            <p className="text-xs text-gray-400 dark:text-slate-500">
              Showing {videos.length} educational video{videos.length !== 1 ? 's' : ''} for{' '}
              <span className="font-medium text-gray-600 dark:text-slate-300">{activeTopic?.name}</span>
              {' '}in <span className="font-medium text-gray-600 dark:text-slate-300">{activeCategory?.name}</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {videos.map((v) => <VideoCard key={v.youtubeId} video={v} categorySlug={category} topicSlug={topic} />)}
            </div>
            {nextPageToken && (
              <div className="flex justify-center pt-2">
                <button
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="px-6 py-2.5 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-gray-600 dark:text-slate-300 hover:border-[#0866D9] hover:text-[#0866D9] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {loadingMore ? 'Loading…' : 'Load more videos'}
                </button>
              </div>
            )}
          </>
        ) : null}
      </main>
    </div>
  )
}

export default Explore
