import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LogOut, Plus, BookOpen, Trash2, Edit3, Check, X, ChevronDown, ChevronUp,
  CheckCircle2, Circle, Calendar, Clock, ArrowUp, ArrowDown, PlayCircle,
  Loader2, AlertCircle, BookmarkPlus, ExternalLink,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { lmsService } from '../../services/lmsService'
import Logo from '../../components/Logo'
import ThemeToggle from '../../components/ThemeToggle'

/* ── Helpers ─────────────────────────────────────────────────────── */
function fmt(date) {
  if (!date) return null
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}
function daysUntil(date) {
  if (!date) return null
  return Math.ceil((new Date(date) - Date.now()) / 86400000)
}
function progress(total, completed) {
  if (!total) return 0
  return Math.round((completed / total) * 100)
}

/* ── Create-playlist modal ───────────────────────────────────────── */
function CreateModal({ onClose, onCreate }) {
  const [name,     setName]     = useState('')
  const [desc,     setDesc]     = useState('')
  const [creating, setCreating] = useState(false)
  const [error,    setError]    = useState(null)

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [onClose])

  const submit = async () => {
    if (!name.trim()) return setError('Playlist name is required.')
    setCreating(true)
    setError(null)
    try {
      const created = await lmsService.createPlaylist(name.trim(), desc.trim())
      onCreate(created)
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create playlist.')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-800 dark:text-slate-100">Create Playlist</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 cursor-pointer">
            <X size={16} />
          </button>
        </div>

        <div className="space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setError(null) }}
            placeholder="Playlist name…"
            maxLength={100}
            autoFocus
            className="w-full px-3.5 py-2.5 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0866D9]/30 focus:border-[#0866D9] transition-colors"
          />
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Description (optional)…"
            maxLength={300}
            rows={2}
            className="w-full px-3.5 py-2.5 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0866D9]/30 focus:border-[#0866D9] transition-colors resize-none"
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3.5 py-2.5 rounded-xl">
            <AlertCircle size={14} className="shrink-0" /> {error}
          </div>
        )}

        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 dark:text-slate-300 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 cursor-pointer">
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={creating || !name.trim()}
            className="flex items-center gap-2 px-5 py-2 text-sm font-semibold bg-[#0866D9] text-white rounded-xl hover:bg-[#0752b0] disabled:opacity-50 cursor-pointer transition-colors"
          >
            {creating ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
            {creating ? 'Creating…' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Inline edit row ─────────────────────────────────────────────── */
function EditNameRow({ value, onSave, onCancel, saving }) {
  const [val, setVal] = useState(value)
  return (
    <div className="flex items-center gap-2 flex-1">
      <input
        type="text"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        maxLength={100}
        autoFocus
        className="flex-1 px-2.5 py-1 text-sm border border-[#0866D9] dark:border-blue-500 rounded-lg bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-200 focus:outline-none"
        onKeyDown={(e) => { if (e.key === 'Enter') onSave(val); if (e.key === 'Escape') onCancel() }}
      />
      <button onClick={() => onSave(val)} disabled={saving || !val.trim()} className="p-1.5 rounded-lg text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 disabled:opacity-50 cursor-pointer">
        {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
      </button>
      <button onClick={onCancel} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 cursor-pointer">
        <X size={14} />
      </button>
    </div>
  )
}

/* ── Single playlist card ────────────────────────────────────────── */
function PlaylistCard({ playlist, onUpdate, onDelete }) {
  const [expanded,  setExpanded]  = useState(false)
  const [editing,   setEditing]   = useState(false)
  const [savingName, setSavingName] = useState(false)
  const [videos,    setVideos]    = useState(playlist.videos || [])
  const [busy,      setBusy]      = useState({}) // per-video loading state

  const pct = progress(playlist.totalVideos, playlist.completedVideos)

  // Sync videos when playlist prop changes
  useEffect(() => setVideos(playlist.videos || []), [playlist.videos])

  const saveName = async (newName) => {
    if (!newName.trim()) return
    setSavingName(true)
    try {
      const updated = await lmsService.updatePlaylist(playlist._id, { name: newName.trim() })
      onUpdate({ ...playlist, ...updated, videos })
    } catch { /* silent */ }
    finally { setSavingName(false); setEditing(false) }
  }

  const handleToggleComplete = async (video) => {
    setBusy((b) => ({ ...b, [video.youtubeId]: 'toggle' }))
    try {
      const res     = await lmsService.toggleVideoComplete(playlist._id, video.youtubeId)
      const updated = videos.map((v) =>
        v.youtubeId === video.youtubeId
          ? { ...v, isCompleted: res.isCompleted, completedAt: res.isCompleted ? new Date() : null }
          : v
      )
      setVideos(updated)
      const completed = updated.filter((v) => v.isCompleted).length
      onUpdate({ ...playlist, videos: updated, completedVideos: completed })
    } catch { /* silent */ }
    finally { setBusy((b) => ({ ...b, [video.youtubeId]: null })) }
  }

  const handleRemoveVideo = async (video) => {
    setBusy((b) => ({ ...b, [video.youtubeId]: 'remove' }))
    try {
      await lmsService.removeVideo(playlist._id, video.youtubeId)
      const updated = videos
        .filter((v) => v.youtubeId !== video.youtubeId)
        .map((v, i) => ({ ...v, order: i }))
      setVideos(updated)
      onUpdate({ ...playlist, videos: updated, totalVideos: updated.length, completedVideos: updated.filter((v) => v.isCompleted).length })
    } catch { /* silent */ }
    finally { setBusy((b) => ({ ...b, [video.youtubeId]: null })) }
  }

  const moveVideo = async (index, direction) => {
    const newVideos = [...videos]
    const target    = index + direction
    if (target < 0 || target >= newVideos.length) return
    ;[newVideos[index], newVideos[target]] = [newVideos[target], newVideos[index]]
    newVideos.forEach((v, i) => { v.order = i })
    setVideos(newVideos)
    try {
      await lmsService.reorderVideos(playlist._id, newVideos.map((v) => v.youtubeId))
    } catch { /* restore on error */ setVideos(videos) }
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
      {/* ── Playlist header ──────────────────────────────────────── */}
      <div className="p-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center shrink-0 mt-0.5">
            <BookOpen size={18} className="text-[#0866D9]" />
          </div>

          <div className="flex-1 min-w-0">
            {editing ? (
              <EditNameRow
                value={playlist.name}
                onSave={saveName}
                onCancel={() => setEditing(false)}
                saving={savingName}
              />
            ) : (
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-gray-900 dark:text-slate-100 truncate">{playlist.name}</h3>
                <button
                  onClick={() => setEditing(true)}
                  className="p-1 rounded text-gray-300 dark:text-slate-600 hover:text-gray-500 dark:hover:text-slate-400 cursor-pointer"
                  title="Rename"
                >
                  <Edit3 size={13} />
                </button>
              </div>
            )}
            {playlist.description && (
              <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5 truncate">{playlist.description}</p>
            )}
            <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-slate-400 flex-wrap">
              <span>{playlist.totalVideos} video{playlist.totalVideos !== 1 ? 's' : ''}</span>
              <span>·</span>
              <span className="text-green-600 dark:text-green-400">{playlist.completedVideos} completed</span>
              <span>·</span>
              <span>{pct}%</span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => onDelete(playlist._id)}
              className="p-1.5 rounded-lg text-gray-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors cursor-pointer"
              title="Delete playlist"
            >
              <Trash2 size={15} />
            </button>
            <button
              onClick={() => setExpanded((x) => !x)}
              className="p-1.5 rounded-lg text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
        </div>

        {/* Progress bar */}
        {playlist.totalVideos > 0 && (
          <div className="mt-3">
            <div className="h-1.5 w-full bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0866D9] to-blue-400 rounded-full transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* ── Video list (expanded) ─────────────────────────────────── */}
      {expanded && (
        <div className="border-t border-gray-100 dark:border-slate-700">
          {videos.length === 0 ? (
            <div className="flex flex-col items-center py-10 gap-2 text-center">
              <BookmarkPlus size={28} className="text-gray-200 dark:text-slate-700" />
              <p className="text-sm text-gray-400 dark:text-slate-500">No videos yet</p>
              <p className="text-xs text-gray-300 dark:text-slate-600">Go to Explore and enrol videos into this playlist.</p>
              <Link to="/explore" className="mt-1 text-xs text-[#0866D9] dark:text-blue-400 hover:underline">
                Explore videos →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50 dark:divide-slate-700/50">
              {videos.map((v, idx) => {
                const dl = daysUntil(v.targetDate)
                const isLoading = busy[v.youtubeId]
                return (
                  <div
                    key={v.youtubeId}
                    className={`flex items-start gap-3 px-5 py-3.5 group transition-colors ${v.isCompleted ? 'bg-green-50/30 dark:bg-green-900/5' : 'hover:bg-gray-50 dark:hover:bg-slate-700/30'}`}
                  >
                    {/* Thumbnail */}
                    <Link to={`/watch/${v.youtubeId}`} className="shrink-0">
                      <div className="relative w-16 h-11 rounded-lg overflow-hidden bg-gray-100 dark:bg-slate-700">
                        {v.thumbnail
                          ? <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover" loading="lazy" />
                          : <PlayCircle size={20} className="absolute inset-0 m-auto text-gray-300" />
                        }
                        {v.isCompleted && (
                          <div className="absolute inset-0 bg-green-600/50 flex items-center justify-center">
                            <CheckCircle2 size={18} className="text-white" />
                          </div>
                        )}
                      </div>
                    </Link>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <Link to={`/watch/${v.youtubeId}`} className="text-sm font-medium text-gray-800 dark:text-slate-200 line-clamp-1 hover:text-[#0866D9] dark:hover:text-blue-400 transition-colors">
                        {v.title || v.youtubeId}
                      </Link>
                      <p className="text-xs text-gray-400 dark:text-slate-500 truncate mt-0.5">{v.channelName}</p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        {v.duration && (
                          <span className="text-xs text-gray-400 dark:text-slate-500 flex items-center gap-0.5">
                            <Clock size={10} />{v.duration}
                          </span>
                        )}
                        {v.targetDate && dl !== null && (
                          <span className={`text-xs flex items-center gap-0.5 ${dl < 0 ? 'text-red-500 dark:text-red-400' : dl <= 2 ? 'text-amber-500 dark:text-amber-400' : 'text-gray-400 dark:text-slate-500'}`}>
                            <Calendar size={10} />
                            {dl < 0 ? `${Math.abs(dl)}d overdue` : dl === 0 ? 'Due today' : `${dl}d left`}
                          </span>
                        )}
                        {v.isCompleted && v.completedAt && (
                          <span className="text-xs text-green-600 dark:text-green-400">
                            ✓ Completed {fmt(v.completedAt)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => moveVideo(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded text-gray-300 dark:text-slate-600 hover:text-gray-600 dark:hover:text-slate-400 disabled:opacity-20 cursor-pointer"
                        title="Move up"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        onClick={() => moveVideo(idx, 1)}
                        disabled={idx === videos.length - 1}
                        className="p-1 rounded text-gray-300 dark:text-slate-600 hover:text-gray-600 dark:hover:text-slate-400 disabled:opacity-20 cursor-pointer"
                        title="Move down"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        onClick={() => handleToggleComplete(v)}
                        disabled={!!isLoading}
                        className={`p-1 rounded transition-colors cursor-pointer ${v.isCompleted ? 'text-green-500 hover:text-gray-400' : 'text-gray-300 dark:text-slate-600 hover:text-green-500'}`}
                        title={v.isCompleted ? 'Mark incomplete' : 'Mark complete'}
                      >
                        {isLoading === 'toggle'
                          ? <Loader2 size={14} className="animate-spin text-gray-400" />
                          : v.isCompleted ? <CheckCircle2 size={14} /> : <Circle size={14} />
                        }
                      </button>
                      <a
                        href={`https://www.youtube.com/watch?v=${v.youtubeId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 rounded text-gray-300 dark:text-slate-600 hover:text-[#0866D9] dark:hover:text-blue-400 cursor-pointer"
                        title="Open on YouTube"
                      >
                        <ExternalLink size={13} />
                      </a>
                      <button
                        onClick={() => handleRemoveVideo(v)}
                        disabled={!!isLoading}
                        className="p-1 rounded text-gray-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 disabled:opacity-50 cursor-pointer"
                        title="Remove from playlist"
                      >
                        {isLoading === 'remove'
                          ? <Loader2 size={13} className="animate-spin" />
                          : <Trash2 size={13} />
                        }
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════
   MyPlaylists page
   ══════════════════════════════════════════════════════════════════ */
function MyPlaylists() {
  const { logout } = useAuth()
  const navigate   = useNavigate()

  const [playlists,    setPlaylists]    = useState([])
  const [loading,      setLoading]      = useState(true)
  const [error,        setError]        = useState(null)
  const [showCreate,   setShowCreate]   = useState(false)
  const [deletingId,   setDeletingId]   = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    lmsService
      .listPlaylists()
      .then(setPlaylists)
      .catch(() => setError('Failed to load playlists.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const handleLogout = async () => { await logout(); navigate('/login', { replace: true }) }

  const handleCreate = (created) => {
    setPlaylists((prev) => [{ ...created, totalVideos: 0, completedVideos: 0 }, ...prev])
  }

  const handleUpdate = (updated) => {
    setPlaylists((prev) => prev.map((p) => (p._id === updated._id ? updated : p)))
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this playlist and all its enrolments?')) return
    setDeletingId(id)
    try {
      await lmsService.deletePlaylist(id)
      setPlaylists((prev) => prev.filter((p) => p._id !== id))
    } catch { /* silent */ }
    finally { setDeletingId(null) }
  }

  const totalVideos     = playlists.reduce((s, p) => s + (p.totalVideos || 0), 0)
  const totalCompleted  = playlists.reduce((s, p) => s + (p.completedVideos || 0), 0)
  const overallPct      = totalVideos ? Math.round((totalCompleted / totalVideos) * 100) : 0

  return (
    <div className="min-h-screen bg-[#f5f7fa] dark:bg-slate-900">
      {/* ── Nav ──────────────────────────────────────────────────── */}
      <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/dashboard"><Logo size="sm" /></Link>
            <nav className="hidden sm:flex items-center gap-1 text-sm font-medium">
              <Link to="/dashboard" className="px-3 py-1.5 text-gray-500 dark:text-slate-400 hover:text-[#0866D9] rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">Dashboard</Link>
              <span className="px-3 py-1.5 text-[#0866D9] dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-lg">My Playlists</span>
            </nav>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors cursor-pointer"
            >
              <LogOut size={15} /><span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* ── Page header ──────────────────────────────────────── */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">My Learning Playlists</h1>
            <p className="text-sm text-gray-400 dark:text-slate-500 mt-0.5">Organise and track your personal learning journey.</p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#0866D9] text-white rounded-xl hover:bg-[#0752b0] transition-colors cursor-pointer"
          >
            <Plus size={16} /> New Playlist
          </button>
        </div>

        {/* ── Summary strip ─────────────────────────────────── */}
        {!loading && playlists.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Playlists',  value: playlists.length },
              { label: 'Videos',     value: totalVideos },
              { label: 'Completed',  value: `${totalCompleted} (${overallPct}%)` },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-4 text-center shadow-sm">
                <p className="text-xl font-bold text-gray-900 dark:text-slate-100">{value}</p>
                <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        )}

        {/* ── Loading ───────────────────────────────────────── */}
        {loading && (
          <div className="flex flex-col items-center py-20 gap-3 text-gray-400 dark:text-slate-500">
            <Loader2 size={32} className="animate-spin" />
            <p className="text-sm">Loading playlists…</p>
          </div>
        )}

        {/* ── Error ─────────────────────────────────────────── */}
        {error && !loading && (
          <div className="flex flex-col items-center py-16 gap-3">
            <AlertCircle size={36} className="text-red-400" />
            <p className="text-sm text-gray-600 dark:text-slate-300">{error}</p>
            <button onClick={load} className="text-sm text-[#0866D9] dark:text-blue-400 hover:underline cursor-pointer">Try again</button>
          </div>
        )}

        {/* ── Empty state ───────────────────────────────────── */}
        {!loading && !error && playlists.length === 0 && (
          <div className="flex flex-col items-center py-20 gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
              <BookOpen size={28} className="text-[#0866D9]" />
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-800 dark:text-slate-200">No playlists yet</p>
              <p className="text-sm text-gray-400 dark:text-slate-500 mt-1 max-w-xs">
                Create a playlist and start enrolling educational videos to track your learning.
              </p>
            </div>
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#0866D9] text-white rounded-xl hover:bg-[#0752b0] transition-colors cursor-pointer"
            >
              <Plus size={16} /> Create your first playlist
            </button>
          </div>
        )}

        {/* ── Playlist cards ─────────────────────────────────── */}
        {!loading && !error && playlists.length > 0 && (
          <div className="space-y-4">
            {playlists.map((p) => (
              <div key={p._id} className={deletingId === p._id ? 'opacity-50 pointer-events-none' : ''}>
                <PlaylistCard
                  playlist={p}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {showCreate && (
        <CreateModal onClose={() => setShowCreate(false)} onCreate={handleCreate} />
      )}
    </div>
  )
}

export default MyPlaylists
