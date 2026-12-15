import { useState, useEffect, useCallback } from 'react'
import { CheckCircle2, XCircle, Tv, Plus, Trash2, ToggleLeft, ToggleRight, Flag, ExternalLink, X } from 'lucide-react'
import AdminLayout   from '../../components/admin/AdminLayout'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import { adminService } from '../../services/adminService'

const TABS = ['Pending', 'Approved', 'Channels']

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
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-gray-800">Add Channel</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer"><X size={18} /></button>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 rounded-xl px-3 py-2 mb-3">{error}</p>}
        <form onSubmit={submit} className="space-y-3">
          {[['channelId','YouTube Channel ID *'], ['channelName','Channel Name *'], ['channelUrl','Channel URL'], ['tags','Tags (comma-separated)']].map(([k, lbl]) => (
            <div key={k}>
              <label className="text-xs text-gray-500 font-medium">{lbl}</label>
              <input name={k} value={form[k]} onChange={e => setForm(f => ({...f, [k]: e.target.value}))}
                className="mt-1 w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#0866D9]" />
            </div>
          ))}
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 text-sm text-gray-600 rounded-xl border hover:bg-gray-50 cursor-pointer">Cancel</button>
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

function AdminModeration() {
  const [tab,       setTab]       = useState(0)
  const [pending,   setPending]   = useState([])
  const [approved,  setApproved]  = useState([])
  const [channels,  setChannels]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [acting,    setActing]    = useState(false)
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

  const approve = async (youtubeId) => {
    try {
      await adminService.moderateVideo(youtubeId, 'approved')
      showToast('Video approved.')
      loadAll()
    } catch { showToast('Failed.', 'error') }
  }

  const reject = async (youtubeId, reason) => {
    try {
      await adminService.moderateVideo(youtubeId, 'rejected', reason)
      showToast('Video rejected.')
      loadAll()
    } catch { showToast('Failed.', 'error') }
  }

  const toggleCh = async (channelId) => {
    try {
      const r = await adminService.toggleChannel(channelId)
      setChannels(prev => prev.map(c => c.channelId === channelId ? r.channel : c))
      showToast(r.message)
    } catch { showToast('Failed.', 'error') }
  }

  const deleteCh = async () => {
    setActing(true)
    try {
      await adminService.deleteChannel(confirm.channelId)
      loadAll()
      setConfirm(null)
      showToast('Channel removed.')
    } catch { showToast('Failed.', 'error') }
    finally { setActing(false) }
  }

  return (
    <AdminLayout title="Content Moderation">
      <div className="max-w-4xl mx-auto space-y-4">

        {toast && (
          <div className={`text-sm px-4 py-2.5 rounded-xl border ${toast.type === 'error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
            {toast.msg}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
          {TABS.map((t, i) => (
            <button key={t} onClick={() => setTab(i)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all cursor-pointer
              ${tab === i ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              {t}
              {i === 0 && pending.length > 0 && (
                <span className="ml-1.5 bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full">{pending.length}</span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-10 text-sm text-gray-400 animate-pulse">Loading…</div>
        ) : (
          <>
            {/* Pending */}
            {tab === 0 && (
              pending.length === 0
                ? <div className="text-center py-16 text-sm text-gray-400">No pending videos.</div>
                : <div className="space-y-3">
                    {pending.map(v => <VideoRow key={v._id} video={v} onApprove={approve} onReject={reject} />)}
                  </div>
            )}

            {/* Approved */}
            {tab === 1 && (
              approved.length === 0
                ? <div className="text-center py-16 text-sm text-gray-400">No approved videos yet.</div>
                : <div className="space-y-3">
                    {approved.map(v => <VideoRow key={v._id} video={v} onApprove={approve} onReject={reject} showActions={false} />)}
                  </div>
            )}

            {/* Channels */}
            {tab === 2 && (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <button onClick={() => setShowAddCh(true)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-[#0866D9] text-white text-sm font-medium rounded-xl hover:bg-[#0752b0] cursor-pointer">
                    <Plus size={15} /> Add Channel
                  </button>
                </div>
                {channels.length === 0
                  ? <div className="text-center py-10 text-sm text-gray-400">No channels.</div>
                  : channels.map(ch => (
                    <div key={ch.channelId} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900">{ch.channelName}</p>
                        <p className="text-xs text-gray-400 font-mono mt-0.5">{ch.channelId}</p>
                        {ch.tags?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {ch.tags.map(t => <span key={t} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{t}</span>)}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ch.isApproved ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                          {ch.isApproved ? 'Approved' : 'Blocked'}
                        </span>
                        <button onClick={() => toggleCh(ch.channelId)} className="p-1.5 text-gray-400 hover:text-amber-500 cursor-pointer">
                          {ch.isApproved ? <ToggleRight size={18} className="text-green-500" /> : <ToggleLeft size={18} />}
                        </button>
                        <button onClick={() => setConfirm(ch)} className="p-1.5 text-gray-400 hover:text-red-500 cursor-pointer">
                          <Trash2 size={14} />
                        </button>
                        {ch.channelUrl && (
                          <a href={ch.channelUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 text-gray-400 hover:text-[#0866D9] cursor-pointer">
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
        loading={acting}
        onConfirm={deleteCh}
        onCancel={() => setConfirm(null)}
      />
    </AdminLayout>
  )
}

export default AdminModeration
