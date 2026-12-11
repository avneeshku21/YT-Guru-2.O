import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, Eye, Flag, CheckCircle2, AlertCircle, ChevronDown, ChevronUp, LogOut, ExternalLink } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { videoService } from '../../services/videoService'
import { progressService } from '../../services/progressService'
import Logo from '../../components/Logo'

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
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
        <h3 className="text-base font-semibold text-gray-800 mb-1">Report this video</h3>
        <p className="text-sm text-gray-500 mb-4">Help us keep YT-Gurukul relevant and safe.</p>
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
              <span className="text-sm text-gray-700">{r}</span>
            </label>
          ))}
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 rounded-xl hover:bg-gray-100 cursor-pointer">Cancel</button>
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
    <div className="min-h-screen bg-[#f5f7fa]">
      {/* Nav */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link to="/dashboard"><Logo size="sm" /></Link>
          <button onClick={handleLogout} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 cursor-pointer">
            <LogOut size={15} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        {/* Back link */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#0866D9] mb-5 cursor-pointer group">
          <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
          Back
        </button>

        {loading && (
          <div className="space-y-4 animate-pulse">
            <div className="aspect-video bg-gray-200 rounded-2xl" />
            <div className="h-5 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-100 rounded w-1/3" />
          </div>
        )}

        {error && !loading && (
          <div className="flex flex-col items-center py-20 gap-3 text-center">
            <AlertCircle size={40} className="text-red-400" />
            <p className="font-semibold text-gray-700">Video unavailable</p>
            <p className="text-sm text-gray-400">{error}</p>
            <Link to="/explore" className="mt-2 text-sm text-[#0866D9] hover:underline">← Back to Explore</Link>
          </div>
        )}

        {video && !loading && (
          <div className="space-y-5">
            {/* ── Player ── */}
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-lg">
              <iframe
                src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`}
                title={video.title}
                className="absolute inset-0 w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            {/* ── Info ── */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-3">
              <h1 className="text-lg font-bold text-gray-900 leading-snug">{video.title}</h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
                <span className="font-medium text-gray-700">{video.channelName}</span>
                {video.viewCount > 0 && (
                  <span className="flex items-center gap-1"><Eye size={13} />{formatCount(video.viewCount)} views</span>
                )}
                {video.publishedAt && <span>{timeAgo(video.publishedAt)}</span>}
                {video.duration && <span className="bg-gray-100 px-2 py-0.5 rounded text-xs font-medium">{video.duration}</span>}
              </div>

              {/* Open on YouTube */}
              <a
                href={`https://www.youtube.com/watch?v=${videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#0866D9] transition-colors"
              >
                <ExternalLink size={12} />
                Open on YouTube
              </a>

              {/* Description */}
              {video.description && (
                <div>
                  <p className={`text-sm text-gray-600 leading-relaxed whitespace-pre-line ${!expanded ? 'line-clamp-3' : ''}`}>
                    {video.description}
                  </p>
                  {video.description.length > 200 && (
                    <button
                      onClick={() => setExpanded(!expanded)}
                      className="flex items-center gap-1 text-xs text-[#0866D9] mt-1.5 hover:underline cursor-pointer"
                    >
                      {expanded ? <><ChevronUp size={12} />Show less</> : <><ChevronDown size={12} />Show more</>}
                    </button>
                  )}
                </div>
              )}

              {/* Report + Mark Complete buttons */}
              <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center gap-3">
                {/* Mark Complete */}
                {completed ? (
                  <p className="flex items-center gap-1.5 text-xs text-green-600 font-medium">
                    <CheckCircle2 size={13} /> Marked as complete
                  </p>
                ) : (
                  <button
                    onClick={handleMarkComplete}
                    disabled={completing}
                    className="flex items-center gap-1.5 text-xs font-medium text-[#0866D9] hover:text-[#0752b0] border border-[#0866D9]/30 rounded-lg px-3 py-1.5 hover:bg-blue-50 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <CheckCircle2 size={13} />
                    {completing ? 'Saving…' : 'Mark as Complete'}
                  </button>
                )}

                {/* Report */}
                <div className="ml-auto">
                  {reportDone ? (
                    <p className="flex items-center gap-1.5 text-xs text-green-600">
                      <CheckCircle2 size={13} /> Report submitted
                    </p>
                  ) : (
                    <>
                      <button onClick={() => setShowReport(true)}
                        className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-500 transition-colors cursor-pointer">
                        <Flag size={13} /> Report this video
                      </button>
                      {reportError && <p className="text-xs text-red-500 mt-1">{reportError}</p>}
                    </>
                  )}
                </div>
              </div>
            </div>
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
    </div>
  )
}

export default Watch
