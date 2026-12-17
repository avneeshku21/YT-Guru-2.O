import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, Eye, Flag, CheckCircle2, AlertCircle, ChevronDown, ChevronUp, LogOut, BookmarkPlus } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { videoService } from '../../services/videoService'
import { progressService } from '../../services/progressService'
import Logo from '../../components/Logo'
import ThemeToggle from '../../components/ThemeToggle'
import EnrollModal from '../../components/lms/EnrollModal'
import NoteEditor from '../../components/lms/NoteEditor'

/* ── Helpers ─────────────────────────────────────────────────────────── */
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

/* ── Report modal ────────────────────────────────────────────────────── */
const REPORT_REASONS = [
  'Not educational or relevant',
  'Inappropriate content',
  'Misleading information',
  'Spam or advertisement',
  'Other',
]

function ReportModal({ onClose, onSubmit, loading }) {
  const [reason, setReason] = useState('')
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
        <h3 className="text-base font-semibold text-gray-800 dark:text-slate-100 mb-1">Report this video</h3>
        <p className="text-sm text-gray-500 dark:text-slate-400 mb-4">Help us keep YT-Gurukul relevant and safe.</p>
        <div className="flex flex-col gap-2 mb-5">
          {REPORT_REASONS.map((r) => (
            <label key={r} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="reason"
                value={r}
                checked={reason === r}
                onChange={() => setReason(r)}
                className="accent-[#0866D9]"
              />
              <span className="text-sm text-gray-700 dark:text-slate-300">{r}</span>
            </label>
          ))}
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 dark:text-slate-300 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 cursor-pointer">Cancel</button>
          <button
            disabled={!reason || loading}
            onClick={() => onSubmit(reason)}
            className="px-4 py-2 text-sm font-medium bg-red-500 text-white rounded-xl hover:bg-red-600 disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Submitting…' : 'Submit Report'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Duration parser ─────────────────────────────────────────────────── */
function parseDurationToMinutes(dur = '') {
  const m = dur.match(/^(?:(\d+):)?(\d+):(\d+)$/)
  if (!m) return 0
  const h = Number(m[1] || 0), min = Number(m[2] || 0), sec = Number(m[3] || 0)
  return Math.round(h * 60 + min + sec / 60)
}

/* ── Watch page ──────────────────────────────────────────────────────── */
function Watch() {
  const { videoId } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { logout } = useAuth()

  const categorySlug = searchParams.get('category') || ''
  const topicSlug    = searchParams.get('topic')    || ''

  const [video,       setVideo]       = useState(null)
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState(null)
  const [expanded,    setExpanded]    = useState(false)
  const [showReport,  setShowReport]  = useState(false)
  const [reporting,   setReporting]   = useState(false)
  const [reportDone,  setReportDone]  = useState(false)
  const [reportError, setReportError] = useState(null)
  const [completed,   setCompleted]   = useState(false)
  const [completing,  setCompleting]  = useState(false)
  const [showEnroll,  setShowEnroll]  = useState(false)

  // ── Actual watch-time tracking via YouTube iframe API ──────────────
  const ytPlayerRef   = useRef(null)   // YT.Player instance
  const watchStartRef = useRef(null)   // Date.now() when play started
  const accSecsRef    = useRef(0)      // accumulated seconds this session
  const saveTimerRef  = useRef(null)

  // Flush accumulated seconds to the backend
  const flushWatchTime = useCallback((ytId) => {
    if (watchStartRef.current) {
      accSecsRef.current += Math.round((Date.now() - watchStartRef.current) / 1000)
      watchStartRef.current = null
    }
    if (accSecsRef.current > 0 && ytId) {
      const secs = accSecsRef.current
      accSecsRef.current = 0
      progressService.updateWatchTime(ytId, secs).catch(() => {})
    }
  }, [])

  // YouTube player state-change handler
  const handleYTState = useCallback((event) => {
    const { PLAYING, PAUSED, ENDED } = { PLAYING: 1, PAUSED: 2, ENDED: 0 }
    if (event.data === PLAYING) {
      watchStartRef.current = Date.now()
    } else if (event.data === PAUSED || event.data === ENDED) {
      if (watchStartRef.current) {
        accSecsRef.current += Math.round((Date.now() - watchStartRef.current) / 1000)
        watchStartRef.current = null
      }
    }
  }, [])

  // Init YT player once video metadata is loaded and iframe is in the DOM
  useEffect(() => {
    if (!video) return
    let destroyed = false
    const currentVideoId = videoId

    const createPlayer = () => {
      if (destroyed) return
      const el = document.getElementById(`yt-player-${currentVideoId}`)
      if (!el || !window.YT?.Player) return
      ytPlayerRef.current = new window.YT.Player(el, {
        events: { onStateChange: handleYTState },
      })
    }

    // Load YT iframe API script once
    if (window.YT?.Player) {
      createPlayer()
    } else {
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const tag = document.createElement('script')
        tag.src = 'https://www.youtube.com/iframe_api'
        document.head.appendChild(tag)
      }
      window.onYouTubeIframeAPIReady = createPlayer
    }

    // Save every 60 s
    saveTimerRef.current = setInterval(() => flushWatchTime(currentVideoId), 60000)

    return () => {
      destroyed = true
      clearInterval(saveTimerRef.current)
      flushWatchTime(currentVideoId)       // final save on page leave
      ytPlayerRef.current?.destroy()
      ytPlayerRef.current = null
    }
  }, [video, videoId, handleYTState, flushWatchTime])

  useEffect(() => {
    setLoading(true)
    setError(null)
    videoService
      .getVideo(videoId)
      .then((v) => {
        setVideo(v)
        // Auto-record watch progress (fire and forget)
        const durationMinutes = parseDurationToMinutes(v.duration)
        progressService.recordWatch({
          youtubeId:    videoId,
          videoTitle:   v.title,
          channelName:  v.channelName,
          thumbnailUrl: v.thumbnail,
          categorySlug,
          topicSlug,
          durationMinutes,
        }).catch(() => {}) // never block the page on progress errors
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load video.'))
      .finally(() => setLoading(false))
  }, [videoId, categorySlug, topicSlug])

  const handleMarkComplete = async () => {
    setCompleting(true)
    try {
      await progressService.markComplete(videoId)
      setCompleted(true)
    } catch { /* silent */ }
    finally { setCompleting(false) }
  }

  const handleReport = async (reason) => {
    setReporting(true)
    setReportError(null)
    try {
      await videoService.reportVideo(videoId, reason)
      setReportDone(true)
      setShowReport(false)
    } catch (err) {
      setReportError(err.response?.data?.message || 'Failed to submit report.')
    } finally {
      setReporting(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa] dark:bg-slate-900">
      {/* Nav */}
      <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link to="/dashboard"><Logo size="sm" /></Link>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button onClick={handleLogout} className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer">
              <LogOut size={15} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        {/* Back link */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-slate-400 hover:text-[#0866D9] dark:hover:text-blue-400 mb-5 cursor-pointer group">
          <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
          Back
        </button>

        {loading && (
          <div className="space-y-4 animate-pulse">
            <div className="aspect-video bg-gray-200 dark:bg-slate-700 rounded-2xl" />
            <div className="h-5 bg-gray-200 dark:bg-slate-700 rounded w-3/4" />
            <div className="h-4 bg-gray-100 dark:bg-slate-700/50 rounded w-1/3" />
          </div>
        )}

        {error && !loading && (
          <div className="flex flex-col items-center py-20 gap-3 text-center">
            <AlertCircle size={40} className="text-red-400" />
            <p className="font-semibold text-gray-700 dark:text-slate-300">Video unavailable</p>
            <p className="text-sm text-gray-400 dark:text-slate-500">{error}</p>
            <Link to="/explore" className="mt-2 text-sm text-[#0866D9] dark:text-blue-400 hover:underline">← Back to Explore</Link>
          </div>
        )}

        {video && !loading && (
          <div className="space-y-5">
            {/* ── Player ── */}
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-lg">
              <iframe
                id={`yt-player-${videoId}`}
                src={`https://www.youtube.com/embed/${videoId}?enablejsapi=1&rel=0&modestbranding=1&origin=${encodeURIComponent(window.location.origin)}`}
                title={video.title}
                className="absolute inset-0 w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            {/* ── Info ── */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 shadow-sm space-y-3">
              <h1 className="text-lg font-bold text-gray-900 dark:text-slate-100 leading-snug">{video.title}</h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-slate-400">
                <span className="font-medium text-gray-700 dark:text-slate-300">{video.channelName}</span>
                {video.viewCount > 0 && (
                  <span className="flex items-center gap-1"><Eye size={13} />{formatCount(video.viewCount)} views</span>
                )}
                {video.publishedAt && <span>{timeAgo(video.publishedAt)}</span>}
                {video.duration && <span className="bg-gray-100 dark:bg-slate-700 px-2 py-0.5 rounded text-xs font-medium dark:text-slate-300">{video.duration}</span>}
              </div>

              {video.description && (
                <div>
                  <p className={`text-sm text-gray-600 dark:text-slate-300 leading-relaxed whitespace-pre-line ${!expanded ? 'line-clamp-3' : ''}`}>
                    {video.description}
                  </p>
                  {video.description.length > 200 && (
                    <button
                      onClick={() => setExpanded(!expanded)}
                      className="flex items-center gap-1 text-xs text-[#0866D9] dark:text-blue-400 mt-1.5 hover:underline cursor-pointer"
                    >
                      {expanded ? <><ChevronUp size={12} />Show less</> : <><ChevronDown size={12} />Show more</>}
                    </button>
                  )}
                </div>
              )}

              <div className="pt-2 border-t border-gray-100 dark:border-slate-700 flex flex-wrap items-center gap-3">
                {completed ? (
                  <p className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400 font-medium">
                    <CheckCircle2 size={13} /> Marked as complete
                  </p>
                ) : (
                  <button
                    onClick={handleMarkComplete}
                    disabled={completing}
                    className="flex items-center gap-1.5 text-xs font-medium text-[#0866D9] dark:text-blue-400 hover:text-[#0752b0] border border-[#0866D9]/30 dark:border-blue-500/40 rounded-lg px-3 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <CheckCircle2 size={13} />
                    {completing ? 'Saving…' : 'Mark as Complete'}
                  </button>
                )}

                {/* Add to playlist */}
                <button
                  onClick={() => setShowEnroll(true)}
                  className="flex items-center gap-1.5 text-xs font-medium text-[#0866D9] dark:text-blue-400 hover:text-[#0752b0] border border-[#0866D9]/30 dark:border-blue-500/40 rounded-lg px-3 py-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors cursor-pointer"
                >
                  <BookmarkPlus size={13} />
                  Add to Playlist
                </button>

                <div className="ml-auto">
                  {reportDone ? (
                    <p className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400">
                      <CheckCircle2 size={13} /> Report submitted
                    </p>
                  ) : (
                    <>
                      <button onClick={() => setShowReport(true)}
                        className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-colors cursor-pointer">
                        <Flag size={13} /> Report this video
                      </button>
                      {reportError && <p className="text-xs text-red-500 mt-1">{reportError}</p>}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* ── Notes editor ── */}
            <NoteEditor youtubeId={videoId} videoTitle={video?.title} />
          </div>
        )}
      </main>

      {showReport && (
        <ReportModal
          onClose={() => setShowReport(false)}
          onSubmit={handleReport}
          loading={reporting}
        />
      )}

      {showEnroll && video && (
        <EnrollModal
          video={{ youtubeId: videoId, title: video.title, thumbnail: video.thumbnail, channelName: video.channelName, duration: video.duration }}
          onClose={() => setShowEnroll(false)}
          onSuccess={() => {}}
        />
      )}
    </div>
  )
}

export default Watch

