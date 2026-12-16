import { useState, useEffect } from 'react'
import {
  X, BookOpen, Plus, Calendar, CheckCircle2, ChevronRight, Loader2, AlertCircle,
} from 'lucide-react'
import { lmsService } from '../../services/lmsService'

/**
 * EnrollModal – lets a student pick an existing playlist or create a new
 * one, set an optional target date, and enroll the given video.
 *
 * Props:
 *   video     – { youtubeId, title, thumbnail, channelName, duration }
 *   onClose   – called to dismiss the modal
 *   onSuccess – called after a successful enrolment
 */
function EnrollModal({ video, onClose, onSuccess }) {
  const [playlists,   setPlaylists]   = useState([])
  const [loading,     setLoading]     = useState(true)
  const [selectedId,  setSelectedId]  = useState('')
  const [newName,     setNewName]     = useState('')
  const [targetDate,  setTargetDate]  = useState('')
  const [enrolling,   setEnrolling]   = useState(false)
  const [error,       setError]       = useState(null)
  const [done,        setDone]        = useState(false)

  useEffect(() => {
    lmsService
      .listPlaylists()
      .then(setPlaylists)
      .catch(() => setError('Failed to load your playlists.'))
      .finally(() => setLoading(false))
  }, [])

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const isAlreadyEnrolled = (p) =>
    p.videos?.some((v) => v.youtubeId === video.youtubeId)

  const handleEnroll = async () => {
    if (!selectedId) return setError('Please select or create a playlist.')
    if (selectedId === 'new' && !newName.trim()) return setError('Enter a name for the new playlist.')

    setEnrolling(true)
    setError(null)
    try {
      let targetId = selectedId

      if (selectedId === 'new') {
        const created = await lmsService.createPlaylist(newName.trim())
        targetId = created._id
      } else {
        const playlist = playlists.find((p) => p._id === selectedId)
        if (isAlreadyEnrolled(playlist)) {
          setError('This video is already in the selected playlist.')
          setEnrolling(false)
          return
        }
      }

      await lmsService.addVideo(targetId, {
        youtubeId:   video.youtubeId,
        title:       video.title        || '',
        thumbnail:   video.thumbnail    || '',
        channelName: video.channelName  || '',
        duration:    video.duration     || '',
        targetDate:  targetDate || null,
      })

      setDone(true)
      setTimeout(() => { onSuccess?.(); onClose() }, 1500)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to enrol video.')
    } finally {
      setEnrolling(false)
    }
  }

  const today = new Date().toISOString().slice(0, 10)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-md shadow-2xl max-h-[90vh] flex flex-col">
        {/* ── Header ─────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-slate-700 shrink-0">
          <div className="flex items-center gap-2">
            <BookOpen size={17} className="text-[#0866D9]" />
            <h2 className="text-base font-semibold text-gray-800 dark:text-slate-100">Add to Playlist</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* ── Video preview ───────────────────────────────────── */}
          <div className="flex gap-3 p-3 bg-gray-50 dark:bg-slate-700/50 rounded-xl">
            <img
              src={video.thumbnail}
              alt={video.title}
              className="w-20 h-14 object-cover rounded-lg shrink-0 bg-gray-200 dark:bg-slate-600"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-slate-100 line-clamp-2 leading-snug">
                {video.title}
              </p>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5 truncate">{video.channelName}</p>
              {video.duration && (
                <span className="text-xs bg-gray-200 dark:bg-slate-600 text-gray-600 dark:text-slate-300 px-1.5 py-0.5 rounded mt-1 inline-block">
                  {video.duration}
                </span>
              )}
            </div>
          </div>

          {/* ── Success state ───────────────────────────────────── */}
          {done && (
            <div className="flex flex-col items-center py-8 gap-3 text-center">
              <div className="w-14 h-14 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <CheckCircle2 size={28} className="text-green-600 dark:text-green-400" />
              </div>
              <p className="font-semibold text-gray-800 dark:text-slate-100">Enrolled successfully!</p>
              <p className="text-sm text-gray-400 dark:text-slate-500">Video added to your playlist.</p>
            </div>
          )}

          {!done && (
            <>
              {/* ── Playlist selection ──────────────────────────── */}
              <div>
                <p className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2.5">Select Playlist</p>

                {loading ? (
                  <div className="flex items-center gap-2 text-sm text-gray-400 dark:text-slate-500 py-4">
                    <Loader2 size={15} className="animate-spin" />
                    Loading playlists…
                  </div>
                ) : (
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-0.5">
                    {playlists.map((p) => {
                      const enrolled = isAlreadyEnrolled(p)
                      return (
                        <label
                          key={p._id}
                          className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all
                            ${selectedId === p._id
                              ? 'border-[#0866D9] bg-blue-50 dark:bg-blue-900/20'
                              : 'border-gray-200 dark:border-slate-600 hover:border-gray-300 dark:hover:border-slate-500 bg-white dark:bg-slate-700/30'
                            }
                            ${enrolled ? 'opacity-55 pointer-events-none' : ''}`}
                        >
                          <input
                            type="radio"
                            name="playlist"
                            value={p._id}
                            checked={selectedId === p._id}
                            onChange={() => setSelectedId(p._id)}
                            disabled={enrolled}
                            className="accent-[#0866D9] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-800 dark:text-slate-200 truncate">{p.name}</p>
                            <p className="text-xs text-gray-400 dark:text-slate-500">
                              {p.totalVideos ?? p.videos?.length ?? 0} video{(p.totalVideos ?? p.videos?.length ?? 0) !== 1 ? 's' : ''}
                            </p>
                          </div>
                          {enrolled && (
                            <span className="text-xs text-green-600 dark:text-green-400 font-medium shrink-0 flex items-center gap-1">
                              <CheckCircle2 size={12} /> Added
                            </span>
                          )}
                        </label>
                      )
                    })}

                    {/* Create new option */}
                    <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all
                      ${selectedId === 'new'
                        ? 'border-[#0866D9] bg-blue-50 dark:bg-blue-900/20'
                        : 'border-dashed border-gray-300 dark:border-slate-600 hover:border-[#0866D9] dark:hover:border-blue-400 bg-white dark:bg-slate-700/30'
                      }`}>
                      <input
                        type="radio"
                        name="playlist"
                        value="new"
                        checked={selectedId === 'new'}
                        onChange={() => setSelectedId('new')}
                        className="accent-[#0866D9] shrink-0"
                      />
                      <Plus size={15} className="text-[#0866D9] shrink-0" />
                      <span className="text-sm font-medium text-[#0866D9] dark:text-blue-400">Create new playlist</span>
                    </label>
                  </div>
                )}

                {selectedId === 'new' && (
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => { setNewName(e.target.value); setError(null) }}
                    placeholder="Playlist name…"
                    maxLength={100}
                    autoFocus
                    className="mt-2.5 w-full px-3.5 py-2.5 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0866D9]/30 focus:border-[#0866D9] transition-colors"
                  />
                )}
              </div>

              {/* ── Target date ─────────────────────────────────── */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                  <Calendar size={14} className="text-gray-400" />
                  Target Completion Date
                  <span className="text-xs font-normal text-gray-400">(optional)</span>
                </label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  min={today}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0866D9]/30 focus:border-[#0866D9] transition-colors"
                />
              </div>

              {/* ── Error ───────────────────────────────────────── */}
              {error && (
                <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3.5 py-2.5 rounded-xl">
                  <AlertCircle size={14} className="shrink-0" />
                  {error}
                </div>
              )}

              {/* ── Actions ─────────────────────────────────────── */}
              <div className="flex gap-2 justify-end pt-1">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-sm text-gray-600 dark:text-slate-300 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleEnroll}
                  disabled={!selectedId || enrolling || loading}
                  className="flex items-center gap-2 px-5 py-2 text-sm font-semibold bg-[#0866D9] text-white rounded-xl hover:bg-[#0752b0] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {enrolling
                    ? <><Loader2 size={14} className="animate-spin" /> Enrolling…</>
                    : <><ChevronRight size={14} /> Enroll</>
                  }
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default EnrollModal
