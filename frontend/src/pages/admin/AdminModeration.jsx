import { useState, useEffect, useCallback, useRef } from 'react'
import {
  CheckCircle2, XCircle, Plus, Trash2, ToggleLeft, ToggleRight,
  Flag, ExternalLink, X, Search, Loader2, AlertCircle,
  Clock, Eye, Video,
} from 'lucide-react'
import AdminLayout   from '../../components/admin/AdminLayout'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import { adminService } from '../../services/adminService'

const TABS = ['Pending', 'Approved', 'Discover', 'Channels']

// ── Filter badge helpers ───────────────────────────────────────────────────
const FILTER_BADGE = {
  pass:      { label: 'PASS',      bg: 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-700' },
  uncertain: { label: 'REVIEW',    bg: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-700' },
  reject:    { label: 'REJECT',    bg: 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-700' },
}
const STATUS_BADGE = {
  new:      { label: 'New',      bg: 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300' },
  pending:  { label: 'Pending',  bg: 'bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' },
  approved: { label: 'Approved', bg: 'bg-blue-50 dark:bg-blue-900/30 text-[#0866D9] dark:text-blue-400' },
  rejected: { label: 'Rejected', bg: 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400' },
}

function formatCount(n) {
  if (!n) return ''
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`
  return String(n)
}

// ── Moderation queue VideoRow ──────────────────────────────────────────────
function VideoRow({ video, onApprove, onReject, showActions = true }) {
  const [rejectReason, setRejectReason] = useState('')
  const [rejecting,    setRejecting]    = useState(false)

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm p-4 flex gap-4">
      {video.thumbnail && (
        <img src={video.thumbnail} alt={video.title} className="w-32 h-20 object-cover rounded-lg shrink-0 bg-gray-100 dark:bg-slate-700" />
      )}
      <div className="flex-1 min-w-0 space-y-1.5">
        <p className="font-medium text-gray-900 dark:text-slate-100 line-clamp-2 text-sm leading-snug">{video.title}</p>
        <p className="text-xs text-gray-500 dark:text-slate-400">{video.channelName} · {video.duration}</p>
        {video.reportCount > 0 && (
          <p className="text-xs text-red-500 flex items-center gap-1"><Flag size={11} /> {video.reportCount} report{video.reportCount !== 1 ? 's' : ''}</p>
        )}
        {video.rejectionReason && (
          <p className="text-xs text-gray-400 dark:text-slate-500">Rejected: {video.rejectionReason}</p>
        )}
        {showActions && (
          <div className="flex flex-wrap gap-2 pt-1">
            <button onClick={() => onApprove(video.youtubeId)}
              className="flex items-center gap-1 px-3 py-1.5 bg-green-500 text-white text-xs rounded-lg hover:bg-green-600 cursor-pointer">
              <CheckCircle2 size={12} /> Approve
            </button>
            {!rejecting ? (
              <button onClick={() => setRejecting(true)}
                className="flex items-center gap-1 px-3 py-1.5 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600 cursor-pointer">
                <XCircle size={12} /> Reject
              </button>
            ) : (
              <div className="flex gap-1">
                <input value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                  placeholder="Reason (optional)" className="border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 rounded-lg px-2 py-1 text-xs outline-none focus:border-red-400 w-36" />
                <button onClick={() => onReject(video.youtubeId, rejectReason)}
                  className="px-2 py-1 bg-red-500 text-white text-xs rounded-lg cursor-pointer">Confirm</button>
                <button onClick={() => setRejecting(false)} className="px-2 py-1 text-gray-500 dark:text-slate-400 cursor-pointer"><X size={12} /></button>
              </div>
            )}
            <a href={`https://youtube.com/watch?v=${video.youtubeId}`} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 dark:border-slate-600 text-gray-500 dark:text-slate-400 text-xs rounded-lg hover:border-gray-400 cursor-pointer">
              <ExternalLink size={12} /> YouTube
            </a>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Discover result card ───────────────────────────────────────────────────
function DiscoverCard({ video, onAction, acting }) {
  const [showReject, setShowReject] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  const fb = FILTER_BADGE[video.filterResult]  || FILTER_BADGE.uncertain
  const sb = STATUS_BADGE[video.existingStatus] || STATUS_BADGE.new

  const isAlreadyDecided = ['approved', 'rejected'].includes(video.existingStatus)

  const friendlyReason = (reason) => {
    const map = {
      yt_category_10: 'Music category',
      yt_category_17: 'Sports category',
      yt_category_20: 'Gaming category',
      yt_category_24: 'Entertainment category',
      yt_category_22_uncertain: 'People & Blogs',
      yt_category_25_uncertain: 'News category',
      yt_category_26_uncertain: 'Howto & Style',
      short_video_possible_shorts: 'Very short (<65s)',
      edu_content: 'Educational content',
      edu_title_signal: 'Educational title',
      edu_exception: 'Educational exception',
      approved_channel: 'Trusted channel',
      no_edu_title_signal: 'No edu keyword in title',
      entertainment_1hit: 'Entertainment term in title',
      entertainment_2hits: '2+ entertainment terms',
      entertainment_hit_no_edu_signal: 'Entertainment + no edu signal',
      entertainment_1hit_needs_review: 'Entertainment term detected',
    }
    for (const [k, v] of Object.entries(map)) {
      if (reason && reason.startsWith(k)) return v
    }
    if (reason?.startsWith('strong_block:')) return `Blocked: ${reason.split(':')[1]}`
    return reason || '—'
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
      <div className="flex gap-3 p-3">
        {/* Thumbnail */}
        <div className="relative shrink-0">
          {video.thumbnail ? (
            <img src={video.thumbnail} alt={video.title} className="w-28 h-[70px] object-cover rounded-lg bg-gray-100 dark:bg-slate-700" />
          ) : (
            <div className="w-28 h-[70px] bg-gray-100 dark:bg-slate-700 rounded-lg flex items-center justify-center">
              <Video size={20} className="text-gray-400" />
            </div>
          )}
          {video.duration && (
            <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] px-1 py-0.5 rounded font-mono">{video.duration}</span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 line-clamp-2 leading-snug mb-1">{video.title}</p>
          <p className="text-xs text-gray-500 dark:text-slate-400 truncate mb-1.5">
            {video.channelName}
            {video.isApprovedChannel && <span className="ml-1.5 text-blue-500 dark:text-blue-400 font-medium">✓ Trusted</span>}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Filter result badge */}
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${fb.bg}`}>
              {fb.label}
            </span>
            <span className="text-[10px] text-gray-400 dark:text-slate-500">{friendlyReason(video.filterReason)}</span>
            {/* Library status badge */}
            <span className={`ml-auto text-[10px] font-medium px-2 py-0.5 rounded-full ${sb.bg}`}>
              {sb.label}
            </span>
          </div>
          {video.viewCount > 0 && (
            <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-1 flex items-center gap-1">
              <Eye size={9} /> {formatCount(video.viewCount)} views
            </p>
          )}
        </div>
      </div>

      {/* Action bar */}
      <div className="px-3 pb-3 flex flex-wrap items-center gap-1.5">
        {!isAlreadyDecided ? (
          <>
            <button disabled={acting === video.youtubeId}
              onClick={() => onAction(video.youtubeId, 'approved')}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-green-500 text-white text-xs rounded-lg hover:bg-green-600 disabled:opacity-50 cursor-pointer">
              <CheckCircle2 size={11} /> Approve
            </button>
            {video.existingStatus === 'new' && (
              <button disabled={acting === video.youtubeId}
                onClick={() => onAction(video.youtubeId, 'pending')}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-amber-500 text-white text-xs rounded-lg hover:bg-amber-600 disabled:opacity-50 cursor-pointer">
                <Clock size={11} /> Queue Review
              </button>
            )}
            {!showReject ? (
              <button onClick={() => setShowReject(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600 cursor-pointer">
                <XCircle size={11} /> Reject
              </button>
            ) : (
              <div className="flex gap-1 flex-wrap">
                <input value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                  placeholder="Reason (optional)" className="border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 rounded-lg px-2 py-1 text-xs outline-none focus:border-red-400 w-32" />
                <button disabled={acting === video.youtubeId}
                  onClick={() => { onAction(video.youtubeId, 'rejected', rejectReason); setShowReject(false) }}
                  className="px-2 py-1 bg-red-500 text-white text-xs rounded-lg disabled:opacity-50 cursor-pointer">Confirm</button>
                <button onClick={() => setShowReject(false)} className="px-1.5 py-1 text-gray-500 dark:text-slate-400 cursor-pointer"><X size={12} /></button>
              </div>
            )}
          </>
        ) : (
          <>
            <span className={`text-xs font-medium ${sb.bg} px-2.5 py-1 rounded-full`}>
              {video.existingStatus === 'approved' ? '✓ In library' : '✗ Rejected'}
            </span>
            {video.existingStatus === 'rejected' && (
              <button disabled={acting === video.youtubeId}
                onClick={() => onAction(video.youtubeId, 'pending')}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-gray-500 text-white text-xs rounded-lg hover:bg-gray-600 disabled:opacity-50 cursor-pointer">
                Restore to Queue
              </button>
            )}
          </>
        )}
        <a href={`https://youtube.com/watch?v=${video.youtubeId}`} target="_blank" rel="noopener noreferrer"
          className="ml-auto flex items-center gap-1 text-[10px] text-gray-400 dark:text-slate-500 hover:text-[#0866D9] cursor-pointer">
          <ExternalLink size={10} /> Watch
        </a>
      </div>
    </div>
  )
}

// ── Add Channel Modal ──────────────────────────────────────────────────────
function AddChannelModal({ onClose, onAdded }) {
  const [form, setForm]   = useState({ channelId: '', channelName: '', channelUrl: '', tags: '' })
  const [saving, setSaving] = useState(false)
  const [error,  setError]  = useState('')

  const submit = async e => {
    e.preventDefault()
    if (!form.channelId.trim() || !form.channelName.trim()) { setError('Channel ID and name are required.'); return }
    setSaving(true); setError('')
    try {
      const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean)
      await adminService.addChannel({ ...form, tags })
      onAdded()
      onClose()
    } catch (err) { setError(err.response?.data?.message || 'Failed to add channel.') }
    finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-gray-800 dark:text-slate-100">Add Channel</h3>
          <button onClick={onClose} className="text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 cursor-pointer"><X size={18} /></button>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 rounded-xl px-3 py-2 mb-3">{error}</p>}
        <form onSubmit={submit} className="space-y-3">
          {[['channelId','YouTube Channel ID *'], ['channelName','Channel Name *'], ['channelUrl','Channel URL'], ['tags','Tags (comma-separated)']].map(([k, lbl]) => (
            <div key={k}>
              <label className="text-xs text-gray-500 dark:text-slate-400 font-medium">{lbl}</label>
              <input name={k} value={form[k]} onChange={e => setForm(f => ({...f, [k]: e.target.value}))}
                className="mt-1 w-full border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#0866D9]" />
            </div>
          ))}
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 text-sm text-gray-600 dark:text-slate-300 rounded-xl border dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 py-2.5 text-sm font-medium bg-[#0866D9] text-white rounded-xl hover:bg-[#0752b0] disabled:opacity-60 cursor-pointer">
              {saving ? 'Adding…' : 'Add Channel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Discover Tab ───────────────────────────────────────────────────────────
function DiscoverTab({ onAction, acting }) {
  const [query,      setQuery]      = useState('')
  const [inputVal,   setInputVal]   = useState('')
  const [videos,     setVideos]     = useState([])
  const [pageToken,  setPageToken]  = useState(null)
  const [loading,    setLoading]    = useState(false)
  const [loadMore,   setLoadMore]   = useState(false)
  const [error,      setError]      = useState(null)
  const [fetched,    setFetched]    = useState(false)
  const [filterView, setFilterView] = useState('all') // all | pass | uncertain | reject
  const inputRef = useRef(null)

  const runSearch = async (q, token = '') => {
    if (token) { setLoadMore(true) } else { setLoading(true); setError(null); setFetched(false) }
    try {
      const result = await adminService.discoverVideos({ q, pageToken: token })
      if (token) {
        setVideos(prev => [...prev, ...(result.videos || [])])
      } else {
        setVideos(result.videos || [])
      }
      setPageToken(result.nextPageToken || null)
      setFetched(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to search YouTube. Check API quota.')
    } finally {
      setLoading(false)
      setLoadMore(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const q = inputVal.trim()
    if (!q) return
    setQuery(q)
    setVideos([])
    setPageToken(null)
    runSearch(q)
  }

  // Update a single card's status after moderation without re-fetching
  const handleLocalAction = async (youtubeId, status, reason) => {
    await onAction(youtubeId, status, reason)
    setVideos(prev => prev.map(v =>
      v.youtubeId === youtubeId ? { ...v, existingStatus: status } : v
    ))
  }

  const filtered = filterView === 'all' ? videos : videos.filter(v => v.filterResult === filterView)

  const counts = {
    all:       videos.length,
    pass:      videos.filter(v => v.filterResult === 'pass').length,
    uncertain: videos.filter(v => v.filterResult === 'uncertain').length,
    reject:    videos.filter(v => v.filterResult === 'reject').length,
  }

  return (
    <div className="space-y-4">
      {/* Search box */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 shadow-sm">
        <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
          <Search size={13} /> Search YouTube for Educational Content
        </p>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            ref={inputRef}
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            placeholder="e.g. Python tutorial, DSA lecture, React full course, GATE CS…"
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 text-sm outline-none focus:border-[#0866D9] focus:ring-2 focus:ring-[#0866D9]/10"
          />
          <button type="submit" disabled={loading || !inputVal.trim()}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#0866D9] text-white text-sm font-semibold rounded-xl hover:bg-[#0752b0] disabled:opacity-50 cursor-pointer">
            {loading ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}
            {loading ? 'Searching…' : 'Search'}
          </button>
        </form>
        <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-2">
          Results are shown with filter scores. Approve relevant videos, reject irrelevant ones, or queue uncertain ones for later review.
        </p>
      </div>

      {/* Results area */}
      {fetched && videos.length > 0 && (
        <>
          {/* Filter chips + summary */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-gray-500 dark:text-slate-400 font-medium">
              {videos.length} results for &ldquo;<span className="text-gray-700 dark:text-slate-300">{query}</span>&rdquo; — show:
            </span>
            {[
              { key: 'all',       label: `All (${counts.all})`,             cls: 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-600' },
              { key: 'pass',      label: `✅ Pass (${counts.pass})`,        cls: 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/50' },
              { key: 'uncertain', label: `⚠️ Review (${counts.uncertain})`, cls: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/50' },
              { key: 'reject',    label: `❌ Reject (${counts.reject})`,    cls: 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50' },
            ].map(({ key, label, cls }) => (
              <button key={key} onClick={() => setFilterView(key)}
                className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all cursor-pointer border ${filterView === key ? 'ring-2 ring-[#0866D9] border-[#0866D9]' : 'border-transparent'} ${cls}`}>
                {label}
              </button>
            ))}
          </div>

          {/* Results grid */}
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filtered.map(v => (
                <DiscoverCard key={v.youtubeId} video={v} onAction={handleLocalAction} acting={acting} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-sm text-gray-400 dark:text-slate-500">
              No {filterView} results.
            </div>
          )}

          {pageToken && (
            <div className="flex justify-center pt-2">
              <button onClick={() => runSearch(query, pageToken)} disabled={loadMore}
                className="px-6 py-2.5 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-gray-600 dark:text-slate-300 hover:border-[#0866D9] disabled:opacity-60 cursor-pointer">
                {loadMore ? <span className="flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Loading…</span> : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}

      {fetched && videos.length === 0 && (
        <div className="text-center py-16 text-sm text-gray-400 dark:text-slate-500">
          No results found for &ldquo;{query}&rdquo;. Try a different query.
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">
          <AlertCircle size={15} /> {error}
        </div>
      )}

      {!fetched && !loading && (
        <div className="text-center py-16 space-y-2">
          <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Search size={24} className="text-[#0866D9]" />
          </div>
          <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">Discover Educational Videos</p>
          <p className="text-xs text-gray-400 dark:text-slate-500 max-w-sm mx-auto">
            Search YouTube across all channels. Each result is scored for educational relevance so you can quickly approve, reject, or queue videos for review.
          </p>
        </div>
      )}
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════
// MAIN AdminModeration
// ══════════════════════════════════════════════════════════════════════════
function AdminModeration() {
  const [tab,       setTab]       = useState(0)
  const [pending,   setPending]   = useState([])
  const [approved,  setApproved]  = useState([])
  const [channels,  setChannels]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [acting,    setActing]    = useState(null)  // youtubeId being actioned
  const [confirm,   setConfirm]   = useState(null)
  const [showAddCh, setShowAddCh] = useState(false)
  const [toast,     setToast]     = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [p, a, c] = await Promise.all([
        adminService.getPendingVideos(),
        adminService.getApprovedVideos(),
        adminService.listChannels(),
      ])
      setPending(p.videos)
      setApproved(a.videos)
      setChannels(c)
    } catch { /* silent */ }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { loadAll() }, [loadAll])

  const handleModerate = async (youtubeId, status, reason = '') => {
    setActing(youtubeId)
    try {
      await adminService.moderateVideo(youtubeId, status, reason)
      showToast(`Video ${status}.`)
      // Reload queue if on queue tabs
      if (tab <= 1) loadAll()
    } catch { showToast('Failed.', 'error') }
    finally { setActing(null) }
  }

  const toggleCh = async (channelId) => {
    try {
      const r = await adminService.toggleChannel(channelId)
      setChannels(prev => prev.map(c => c.channelId === channelId ? r.channel : c))
      showToast(r.message)
    } catch { showToast('Failed.', 'error') }
  }

  const deleteCh = async () => {
    setActing('del')
    try {
      await adminService.deleteChannel(confirm.channelId)
      loadAll()
      setConfirm(null)
      showToast('Channel removed.')
    } catch { showToast('Failed.', 'error') }
    finally { setActing(null) }
  }

  return (
    <AdminLayout title="Content Moderation">
      <div className="max-w-5xl mx-auto space-y-4">

        {toast && (
          <div className={`text-sm px-4 py-2.5 rounded-xl border ${toast.type === 'error' ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800' : 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800'}`}>
            {toast.msg}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 rounded-xl p-1 w-fit">
          {TABS.map((t, i) => (
            <button key={t} onClick={() => setTab(i)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all cursor-pointer
              ${tab === i ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 shadow-sm' : 'text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200'}`}>
              {t}
              {i === 0 && pending.length > 0 && (
                <span className="ml-1.5 bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full">{pending.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* Tab: Pending & Approved use loading state; Discover & Channels don't */}
        {tab <= 1 && loading ? (
          <div className="text-center py-10 text-sm text-gray-400 dark:text-slate-500 animate-pulse">Loading…</div>
        ) : (
          <>
            {/* Pending */}
            {tab === 0 && (
              pending.length === 0
                ? <div className="text-center py-16 text-sm text-gray-400 dark:text-slate-500">No pending videos.</div>
                : <div className="space-y-3">
                    {pending.map(v => <VideoRow key={v._id} video={v} onApprove={id => handleModerate(id, 'approved')} onReject={(id, r) => handleModerate(id, 'rejected', r)} />)}
                  </div>
            )}

            {/* Approved */}
            {tab === 1 && (
              approved.length === 0
                ? <div className="text-center py-16 text-sm text-gray-400 dark:text-slate-500">No approved videos yet.</div>
                : <div className="space-y-3">
                    {approved.map(v => <VideoRow key={v._id} video={v} onApprove={id => handleModerate(id, 'approved')} onReject={(id, r) => handleModerate(id, 'rejected', r)} showActions={false} />)}
                  </div>
            )}

            {/* Discover */}
            {tab === 2 && (
              <DiscoverTab onAction={handleModerate} acting={acting} />
            )}

            {/* Channels */}
            {tab === 3 && (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <button onClick={() => setShowAddCh(true)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-[#0866D9] text-white text-sm font-medium rounded-xl hover:bg-[#0752b0] cursor-pointer">
                    <Plus size={15} /> Add Channel
                  </button>
                </div>
                {channels.length === 0
                  ? <div className="text-center py-10 text-sm text-gray-400 dark:text-slate-500">No channels.</div>
                  : channels.map(ch => (
                    <div key={ch.channelId} className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 dark:text-slate-100">{ch.channelName}</p>
                        <p className="text-xs text-gray-400 dark:text-slate-500 font-mono mt-0.5">{ch.channelId}</p>
                        {ch.tags?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {ch.tags.map(t => <span key={t} className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 px-2 py-0.5 rounded-full">{t}</span>)}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ch.isApproved ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400'}`}>
                          {ch.isApproved ? 'Approved' : 'Blocked'}
                        </span>
                        <button onClick={() => toggleCh(ch.channelId)} className="p-1.5 text-gray-400 hover:text-amber-500 cursor-pointer">
                          {ch.isApproved ? <ToggleRight size={18} className="text-green-500" /> : <ToggleLeft size={18} />}
                        </button>
                        <button onClick={() => setConfirm(ch)} className="p-1.5 text-gray-400 hover:text-red-500 cursor-pointer">
                          <Trash2 size={14} />
                        </button>
                        {ch.channelUrl && (
                          <a href={ch.channelUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 text-gray-400 dark:text-slate-500 hover:text-[#0866D9] cursor-pointer">
                            <ExternalLink size={14} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))
                }
              </div>
            )}
          </>
        )}
      </div>

      {showAddCh && <AddChannelModal onClose={() => setShowAddCh(false)} onAdded={loadAll} />}

      <ConfirmDialog
        open={!!confirm}
        title={`Remove "${confirm?.channelName}"?`}
        message="This channel will be removed from the approved list."
        confirmText="Remove"
        variant="danger"
        loading={acting === 'del'}
        onConfirm={deleteCh}
        onCancel={() => setConfirm(null)}
      />
    </AdminLayout>
  )
}

export default AdminModeration
