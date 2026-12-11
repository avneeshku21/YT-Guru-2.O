import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { LogOut, AlertCircle, SearchX, Wifi } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { videoService } from '../../services/videoService'
import Logo from '../../components/Logo'
import SearchBar from '../../components/video/SearchBar'
import CategoryFilter from '../../components/video/CategoryFilter'
import VideoCard from '../../components/video/VideoCard'
import { VideoGridSkeleton } from '../../components/video/VideoSkeleton'

/* ── Nav ─────────────────────────────────────────────────────────────── */
function TopNav({ onLogout }) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <Link to="/dashboard"><Logo size="sm" /></Link>
        <nav className="hidden sm:flex items-center gap-1 text-sm font-medium">
          <Link to="/dashboard" className="px-3 py-1.5 text-gray-500 hover:text-[#0866D9] rounded-lg hover:bg-blue-50 transition-colors">Dashboard</Link>
          <span className="px-3 py-1.5 text-[#0866D9] bg-blue-50 rounded-lg">Explore</span>
        </nav>
        <button
          onClick={onLogout}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
        >
          <LogOut size={15} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  )
}

/* ── Empty / Error states ────────────────────────────────────────────── */
function EmptyState({ query }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
      <SearchX size={40} className="text-gray-300" />
      <p className="text-lg font-semibold text-gray-700">No results found</p>
      <p className="text-sm text-gray-400 max-w-sm">
        {query
          ? `No educational videos matched "${query}". Try different keywords or browse a category.`
          : 'Select a category or type a search term to discover videos.'}
      </p>
    </div>
  )
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
      {message?.includes('quota') ? <Wifi size={40} className="text-amber-400" /> : <AlertCircle size={40} className="text-red-400" />}
      <p className="text-lg font-semibold text-gray-700">
        {message?.includes('quota') ? 'Daily quota reached' : 'Something went wrong'}
      </p>
      <p className="text-sm text-gray-400 max-w-sm">{message}</p>
      {!message?.includes('quota') && (
        <button onClick={onRetry} className="mt-2 px-4 py-2 bg-[#0866D9] text-white text-sm rounded-xl hover:bg-[#0752b0] cursor-pointer">
          Try Again
        </button>
      )}
    </div>
  )
}

/* ── Main page ───────────────────────────────────────────────────────── */
function Explore() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  // Derive state from URL so the page is shareable / bookmarkable
  const urlQuery    = searchParams.get('q') || ''
  const urlCategory = searchParams.get('category') || ''

  const [query,         setQuery]         = useState(urlQuery)
  const [activeQuery,   setActiveQuery]   = useState(urlQuery)
  const [category,      setCategory]      = useState(urlCategory)
  const [categories,    setCategories]    = useState([])
  const [videos,        setVideos]        = useState([])
  const [nextPageToken, setNextPageToken] = useState(null)
  const [loading,       setLoading]       = useState(false)
  const [loadingMore,   setLoadingMore]   = useState(false)
  const [error,         setError]         = useState(null)
  const [initialized,   setInitialized]   = useState(false)

  // Load categories once
  useEffect(() => {
    videoService.getCategories().then(setCategories).catch(() => {})
  }, [])

  // Core fetch – replaces current video list
  const fetchVideos = useCallback(async (q, cat, token = '') => {
    setLoading(true)
    setError(null)
    try {
      const result = await videoService.search({ q, category: cat, pageToken: token })
      setVideos(result.videos)
      setNextPageToken(result.nextPageToken)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load videos. Please try again.')
      setVideos([])
    } finally {
      setLoading(false)
      setInitialized(true)
    }
  }, [])

  // Re-fetch when activeQuery or category changes
  useEffect(() => {
    // Sync URL
    const params = {}
    if (activeQuery) params.q = activeQuery
    if (category)    params.category = category
    setSearchParams(params, { replace: true })

    fetchVideos(activeQuery, category)
  }, [activeQuery, category, fetchVideos, setSearchParams])

  const handleSearch = (q) => {
    setQuery(q)
    setActiveQuery(q)
  }

  const handleCategory = (slug) => {
    setCategory(slug)
  }

  const handleLoadMore = async () => {
    if (!nextPageToken || loadingMore) return
    setLoadingMore(true)
    try {
      const result = await videoService.search({ q: activeQuery, category, pageToken: nextPageToken })
      setVideos((prev) => [...prev, ...result.videos])
      setNextPageToken(result.nextPageToken)
    } catch {
      // silently ignore load-more errors
    } finally {
      setLoadingMore(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa]">
      <TopNav onLogout={handleLogout} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">

        {/* Search */}
        <SearchBar
          initialValue={query}
          onSearch={handleSearch}
          loading={loading}
        />

        {/* Category chips */}
        {categories.length > 0 && (
          <CategoryFilter
            categories={categories}
            selected={category}
            onChange={handleCategory}
          />
        )}

        {/* Results */}
        {loading ? (
          <VideoGridSkeleton count={12} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchVideos(activeQuery, category)} />
        ) : !initialized || (videos.length === 0 && initialized) ? (
          <EmptyState query={activeQuery} />
        ) : (
          <>
            {/* Count */}
            <p className="text-xs text-gray-400">
              Showing {videos.length} educational video{videos.length !== 1 ? 's' : ''}
              {activeQuery && <> for <span className="font-medium text-gray-600">"{activeQuery}"</span></>}
            </p>

            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {videos.map((v) => <VideoCard key={v.youtubeId} video={v} />)}
            </div>

            {/* Load more */}
            {nextPageToken && (
              <div className="flex justify-center pt-4">
                <button
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="px-6 py-2.5 border border-gray-200 bg-white rounded-xl text-sm font-medium text-gray-600 hover:border-[#0866D9] hover:text-[#0866D9] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {loadingMore ? 'Loading…' : 'Load more videos'}
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default Explore
