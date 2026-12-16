import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import {
  LogOut, AlertCircle, SearchX, Wifi, BookOpen,
  Filter, ChevronDown, Layers, Clock, X, ArrowUpDown,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { videoService } from '../../services/videoService'
import Logo from '../../components/Logo'
import ThemeToggle from '../../components/ThemeToggle'
import SearchBar from '../../components/video/SearchBar'
import CategoryFilter from '../../components/video/CategoryFilter'
import TopicSelector from '../../components/video/TopicSelector'
import VideoCard from '../../components/video/VideoCard'
import EnrollModal from '../../components/lms/EnrollModal'
import { VideoGridSkeleton } from '../../components/video/VideoSkeleton'

// -- Filter options ---------------------------------------------------------
const DURATION_OPTIONS = [
  { value: 'any',    label: 'Any length' },
  { value: 'short',  label: '< 4 min' },
  { value: 'medium', label: '4 � 20 min' },
  { value: 'long',   label: '20 min+' },
]

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Most Relevant' },
  { value: 'viewCount', label: 'Most Viewed' },
  { value: 'date',      label: 'Latest' },
  { value: 'rating',    label: 'Top Rated' },
]

// -- Navbar -----------------------------------------------------------------
function TopNav({ onLogout }) {
  return (
    <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <Link to="/dashboard"><Logo size="sm" /></Link>
        <nav className="hidden sm:flex items-center gap-1 text-sm font-medium">
          <Link to="/dashboard" className="px-3 py-1.5 text-gray-500 dark:text-slate-400 hover:text-[#0866D9] rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">Dashboard</Link>
          <span className="px-3 py-1.5 text-[#0866D9] dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-lg">Explore</span>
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

// -- Filter bar -------------------------------------------------------------
function FilterBar({ duration, onDuration, category, onCategory, categories, sortBy, onSortBy }) {
  const [catOpen, setCatOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function outside(e) { if (ref.current && !ref.current.contains(e.target)) setCatOpen(false) }
    document.addEventListener('mousedown', outside)
    return () => document.removeEventListener('mousedown', outside)
  }, [])

  const activeCat  = categories.find((c) => c.slug === category)
  const activeSort = SORT_OPTIONS.find((s) => s.value === sortBy) || SORT_OPTIONS[0]

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Sort chips */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <ArrowUpDown size={13} className="text-gray-400 dark:text-slate-500 shrink-0" />
        <span className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Sort</span>
        {SORT_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onSortBy(opt.value)}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer
              ${sortBy === opt.value
                ? 'bg-[#0866D9] border-[#0866D9] text-white'
                : 'bg-white dark:bg-slate-700 border-gray-200 dark:border-slate-600 text-gray-600 dark:text-slate-300 hover:border-[#0866D9] hover:text-[#0866D9] dark:hover:border-blue-400 dark:hover:text-blue-400'
              }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Divider */}
      <div className="hidden sm:block w-px h-5 bg-gray-200 dark:bg-slate-700" />

      {/* Duration chips */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <Clock size={13} className="text-gray-400 dark:text-slate-500 shrink-0" />
        <span className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Duration</span>
        {DURATION_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onDuration(opt.value)}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer
              ${duration === opt.value
                ? 'bg-[#0866D9] border-[#0866D9] text-white'
                : 'bg-white dark:bg-slate-700 border-gray-200 dark:border-slate-600 text-gray-600 dark:text-slate-300 hover:border-[#0866D9] hover:text-[#0866D9] dark:hover:border-blue-400 dark:hover:text-blue-400'
              }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Divider */}
      <div className="hidden sm:block w-px h-5 bg-gray-200 dark:bg-slate-700" />

      {/* Category dropdown */}
      <div ref={ref} className="relative flex items-center gap-1.5">
        <Layers size={13} className="text-gray-400 dark:text-slate-500 shrink-0" />
        <span className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Category</span>
        <button
          onClick={() => setCatOpen((o) => !o)}
          className="ml-1 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer bg-white dark:bg-slate-700 border-gray-200 dark:border-slate-600 text-gray-700 dark:text-slate-200 hover:border-[#0866D9] hover:text-[#0866D9] dark:hover:border-blue-400 dark:hover:text-blue-400"
        >
          {activeCat ? <><span>{activeCat.icon}</span><span>{activeCat.name}</span></> : <span>All categories</span>}
          <ChevronDown size={11} className={`transition-transform ${catOpen ? 'rotate-180' : ''}`} />
        </button>
        {catOpen && (
          <div className="absolute top-full left-0 mt-1 z-30 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl shadow-xl min-w-[200px] overflow-hidden py-1">
            <button onClick={() => { onCategory(''); setCatOpen(false) }}
              className={`w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer ${!category ? 'bg-blue-50 dark:bg-blue-900/30 text-[#0866D9] dark:text-blue-400 font-medium' : 'text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700'}`}>
              All categories
            </button>
            {categories.map((cat) => (
              <button key={cat.slug} onClick={() => { onCategory(cat.slug); setCatOpen(false) }}
                className={`w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer flex items-center gap-2 ${category === cat.slug ? 'bg-blue-50 dark:bg-blue-900/30 text-[#0866D9] dark:text-blue-400 font-medium' : 'text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700'}`}>
                <span>{cat.icon}</span><span>{cat.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Active filter badges */}
      {(category || duration !== 'any') && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {duration !== 'any' && (
            <span className="flex items-center gap-1 text-xs bg-[#0866D9]/10 dark:bg-blue-900/30 text-[#0866D9] dark:text-blue-400 px-2.5 py-1 rounded-full font-medium">
              {DURATION_OPTIONS.find((d) => d.value === duration)?.label}
              <button onClick={() => onDuration('any')} className="hover:text-[#0752b0] cursor-pointer"><X size={11} /></button>
            </span>
          )}
          {category && activeCat && (
            <span className="flex items-center gap-1 text-xs bg-[#0866D9]/10 dark:bg-blue-900/30 text-[#0866D9] dark:text-blue-400 px-2.5 py-1 rounded-full font-medium">
              {activeCat.name}
              <button onClick={() => onCategory('')} className="hover:text-[#0752b0] cursor-pointer"><X size={11} /></button>
            </span>
          )}
        </div>
      )}
    </div>
  )
}

// -- Empty / Error / Prompt states ------------------------------------------
function EmptySearch({ query }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
      <SearchX size={44} className="text-gray-300 dark:text-slate-600" />
      <p className="text-lg font-semibold text-gray-700 dark:text-slate-300">No results found</p>
      <p className="text-sm text-gray-400 dark:text-slate-500 max-w-sm">
        No educational videos found for <span className="font-medium">&ldquo;{query}&rdquo;</span>.
        Try different keywords or browse by category below.
      </p>
    </div>
  )
}

function EmptyBrowse({ topic }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
      <SearchX size={40} className="text-gray-300 dark:text-slate-600" />
      <p className="text-lg font-semibold text-gray-700 dark:text-slate-300">No results found</p>
      <p className="text-sm text-gray-400 dark:text-slate-500 max-w-sm">
        No educational videos were found for &ldquo;{topic}&rdquo;. Try another topic.
      </p>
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

function ErrorState({ message, onRetry }) {
  const isQuota = message?.toLowerCase().includes('quota')
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
      {isQuota ? <Wifi size={44} className="text-amber-400" /> : <AlertCircle size={44} className="text-red-400" />}
      <p className="text-lg font-semibold text-gray-700 dark:text-slate-300">
        {isQuota ? 'Daily quota reached' : 'Something went wrong'}
      </p>
      <p className="text-sm text-gray-400 dark:text-slate-500 max-w-sm">{message}</p>
      {!isQuota && (
        <button onClick={onRetry} className="mt-2 px-4 py-2 bg-[#0866D9] text-white text-sm rounded-xl hover:bg-[#0752b0] cursor-pointer">
          Try Again
        </button>
      )}
    </div>
  )
}

function WelcomeBanner() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
      <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
        <BookOpen size={28} className="text-[#0866D9]" />
      </div>
      <div>
        <p className="text-lg font-semibold text-gray-800 dark:text-slate-200">Search or Browse</p>
        <p className="text-sm text-gray-400 dark:text-slate-500 mt-1 max-w-sm">
          Type keywords above to search, or pick a category below to browse curated topics.
        </p>
      </div>
    </div>
  )
}

function LoadMoreButton({ onClick, loading }) {
  return (
    <div className="flex justify-center pt-4">
      <button onClick={onClick} disabled={loading}
        className="px-8 py-2.5 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-gray-600 dark:text-slate-300 hover:border-[#0866D9] hover:text-[#0866D9] dark:hover:border-blue-400 dark:hover:text-blue-400 disabled:opacity-60 transition-colors cursor-pointer">
        {loading ? 'Loading�' : 'Load more videos'}
      </button>
    </div>
  )
}

// --------------------------------------------------------------------------
// MAIN Explore component
// --------------------------------------------------------------------------
function Explore() {
  const { logout } = useAuth()
  const navigate   = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [categories, setCategories] = useState([])

  // -- Search mode state --------------------------------------------------
  const [searchQuery,    setSearchQuery]    = useState(searchParams.get('q')        || '')
  const [filterDuration, setFilterDuration] = useState(searchParams.get('duration') || 'any')
  const [filterCategory, setFilterCategory] = useState(searchParams.get('fcat')     || '')
  const [filterSortBy,   setFilterSortBy]   = useState(searchParams.get('sortBy')   || 'relevance')
  const [searchResults,  setSearchResults]  = useState([])
  const [searchToken,    setSearchToken]    = useState(null)
  const [searchLoading,  setSearchLoading]  = useState(false)
  const [searchLoadMore, setSearchLoadMore] = useState(false)
  const [searchError,    setSearchError]    = useState(null)
  const [searchFetched,  setSearchFetched]  = useState(false)
  const [searchChannel,  setSearchChannel]  = useState(null)  // { id, name } when channel search
  const [enrollTarget,   setEnrollTarget]   = useState(null) // video being enrolled

  // -- Browse mode state --------------------------------------------------
  const [browseCategory, setBrowseCategory] = useState(searchParams.get('category') || '')
  const [browseTopic,    setBrowseTopic]    = useState(searchParams.get('topic')    || '')
  const [browseVideos,   setBrowseVideos]   = useState([])
  const [browseToken,    setBrowseToken]    = useState(null)
  const [browseLoading,  setBrowseLoading]  = useState(false)
  const [browseMore,     setBrowseMore]     = useState(false)
  const [browseError,    setBrowseError]    = useState(null)
  const [browseFetched,  setBrowseFetched]  = useState(false)

  const mode = searchQuery ? 'search' : 'browse'

  useEffect(() => { videoService.getCategories().then(setCategories).catch(() => {}) }, [])

  // Sync URL params
  useEffect(() => {
    const params = {}
    if (searchQuery) {
      params.q = searchQuery
      if (filterDuration && filterDuration !== 'any') params.duration = filterDuration
      if (filterCategory) params.fcat = filterCategory
      if (filterSortBy && filterSortBy !== 'relevance') params.sortBy = filterSortBy
    } else {
      if (browseCategory) params.category = browseCategory
      if (browseTopic)    params.topic    = browseTopic
    }
    setSearchParams(params, { replace: true })
  }, [searchQuery, filterDuration, filterCategory, browseCategory, browseTopic, setSearchParams])

  // -- Fetch text-search results ------------------------------------------
  const runSearch = useCallback(async (q, cat, dur, sortByVal, token = '') => {
    if (token) { setSearchLoadMore(true) }
    else       { setSearchLoading(true); setSearchError(null); setSearchFetched(false); setSearchChannel(null) }
    try {
      const result = await videoService.textSearch({ q, category: cat, duration: dur, sortBy: sortByVal, pageToken: token })
      if (token) setSearchResults((p) => [...p, ...(result.videos || [])])
      else       setSearchResults(result.videos || [])
      setSearchToken(result.nextPageToken || null)
      if (result.channel) setSearchChannel(result.channel)
    } catch (err) {
      setSearchError(err.response?.data?.message || 'Failed to search videos. Please try again.')
      if (!token) setSearchResults([])
    } finally {
      setSearchLoading(false)
      setSearchLoadMore(false)
      setSearchFetched(true)
    }
  }, [])

  useEffect(() => {
    if (!searchQuery) return
    setSearchResults([])
    setSearchFetched(false)
    runSearch(searchQuery, filterCategory, filterDuration, filterSortBy)
  }, [searchQuery, filterCategory, filterDuration, filterSortBy, runSearch])

  // -- Fetch browse results -----------------------------------------------
  const runBrowse = useCallback(async (cat, top, token = '') => {
    if (token) { setBrowseMore(true) }
    else       { setBrowseLoading(true); setBrowseError(null); setBrowseFetched(false) }
    try {
      const result = await videoService.search({ category: cat, topic: top, pageToken: token })
      if (token) setBrowseVideos((p) => [...p, ...(result.videos || [])])
      else       setBrowseVideos(result.videos || [])
      setBrowseToken(result.nextPageToken || null)
    } catch (err) {
      setBrowseError(err.response?.data?.message || 'Failed to load videos. Please try again.')
      if (!token) setBrowseVideos([])
    } finally {
      setBrowseLoading(false)
      setBrowseMore(false)
      setBrowseFetched(true)
    }
  }, [])

  useEffect(() => {
    if (!browseCategory || !browseTopic) return
    setBrowseVideos([])
    setBrowseFetched(false)
    runBrowse(browseCategory, browseTopic)
  }, [browseCategory, browseTopic, runBrowse])

  // -- Handlers ----------------------------------------------------------
  const handleSearch = (q) => {
    if (!q) {
      setSearchQuery('')
      setSearchResults([])
      setSearchFetched(false)
      setSearchError(null)
      return
    }
    setSearchQuery(q)
  }

  const handleBrowseCategory = (slug) => {
    setBrowseCategory(slug)
    setBrowseTopic('')
    setBrowseVideos([])
    setBrowseFetched(false)
    setBrowseError(null)
  }

  const handleBrowseTopic = (slug) => {
    setBrowseTopic(slug)
    setBrowseVideos([])
    setBrowseFetched(false)
  }

  const handleLogout = async () => { await logout(); navigate('/login', { replace: true }) }

  const activeCategory = categories.find((c) => c.slug === browseCategory)
  const browseTopics   = activeCategory?.topics || []
  const activeTopic    = browseTopics.find((t) => t.slug === browseTopic)
  const filterCatName  = categories.find((c) => c.slug === filterCategory)?.name

  return (
    <div className="min-h-screen bg-[#f5f7fa] dark:bg-slate-900">
      <TopNav onLogout={handleLogout} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-4">

        {/* -- Search box + filters ------------------------------------- */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <Filter size={15} className="text-[#0866D9]" />
            <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300">Search Educational Videos</h2>
          </div>
          <SearchBar
            initialValue={searchQuery}
            onSearch={handleSearch}
            loading={searchLoading}
            placeholder="Search by keyword, topic, or channel (@chaiaurcode, @nesoacademy�)"
          />
          {/* Filter row � only shown while in search mode */}
          {mode === 'search' && categories.length > 0 && (
            <div className="pt-1 border-t border-gray-100 dark:border-slate-700">
              <FilterBar
                duration={filterDuration}
                onDuration={setFilterDuration}
                category={filterCategory}
                onCategory={setFilterCategory}
                categories={categories}
                sortBy={filterSortBy}
                onSortBy={setFilterSortBy}
              />
            </div>
          )}
        </div>

        {/* -- SEARCH RESULTS ------------------------------------------ */}
        {mode === 'search' && (
          <>
            {searchLoading ? (
              <VideoGridSkeleton count={12} />
            ) : searchError ? (
              <ErrorState message={searchError} onRetry={() => runSearch(searchQuery, filterCategory, filterDuration, filterSortBy)} />
            ) : searchFetched && searchResults.length === 0 ? (
              <EmptySearch query={searchQuery} />
            ) : searchFetched ? (
              <>
                <p className="text-xs text-gray-400 dark:text-slate-500">
                  {searchChannel
                    ? <>Showing <span className="font-medium text-gray-600 dark:text-slate-300">{searchResults.length}</span> videos from channel <span className="font-medium text-[#0866D9] dark:text-blue-400">{searchChannel.name}</span></>
                    : <>Showing <span className="font-medium text-gray-600 dark:text-slate-300">{searchResults.length}</span> educational
                      video{searchResults.length !== 1 ? 's' : ''} for &ldquo;<span className="font-medium text-gray-600 dark:text-slate-300">{searchQuery}</span>&rdquo;
                      {filterCatName && <> in <span className="font-medium text-gray-600 dark:text-slate-300">{filterCatName}</span></>}
                    </>
                  }
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {searchResults.map((v) => <VideoCard key={v.youtubeId} video={v} onEnroll={setEnrollTarget} />)}
                </div>
                {searchToken && (
                  <LoadMoreButton
                    onClick={() => runSearch(searchQuery, filterCategory, filterDuration, filterSortBy, searchToken)}
                    loading={searchLoadMore}
                  />
                )}
              </>
            ) : null}
          </>
        )}

        {/* -- BROWSE BY CATEGORY -------------------------------------- */}
        {mode === 'browse' && (
          <>
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-4 shadow-sm">
              <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-3">
                Browse by Category
              </p>
              <CategoryFilter categories={categories} selected={browseCategory} onChange={handleBrowseCategory} />
            </div>

            {browseCategory && browseTopics.length > 0 && (
              <TopicSelector topics={browseTopics} selected={browseTopic} onChange={handleBrowseTopic} />
            )}

            {!browseCategory ? (
              <WelcomeBanner />
            ) : !browseTopic ? (
              <TopicPrompt categoryName={activeCategory?.name || browseCategory} />
            ) : browseLoading ? (
              <VideoGridSkeleton count={12} />
            ) : browseError ? (
              <ErrorState message={browseError} onRetry={() => runBrowse(browseCategory, browseTopic)} />
            ) : browseFetched && browseVideos.length === 0 ? (
              <EmptyBrowse topic={activeTopic?.name || browseTopic} />
            ) : browseFetched ? (
              <>
                <p className="text-xs text-gray-400 dark:text-slate-500">
                  Showing {browseVideos.length} educational video{browseVideos.length !== 1 ? 's' : ''} for{' '}
                  <span className="font-medium text-gray-600 dark:text-slate-300">{activeTopic?.name}</span>
                  {' '}in <span className="font-medium text-gray-600 dark:text-slate-300">{activeCategory?.name}</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {browseVideos.map((v) => <VideoCard key={v.youtubeId} video={v} categorySlug={browseCategory} topicSlug={browseTopic} onEnroll={setEnrollTarget} />)}
                </div>
                {browseToken && (
                  <LoadMoreButton
                    onClick={() => runBrowse(browseCategory, browseTopic, browseToken)}
                    loading={browseMore}
                  />
                )}
              </>
            ) : null}
          </>
        )}
      </main>

      {enrollTarget && (
        <EnrollModal
          video={enrollTarget}
          onClose={() => setEnrollTarget(null)}
          onSuccess={() => setEnrollTarget(null)}
        />
      )}
    </div>
  )
}

export default Explore




