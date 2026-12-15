import { useState, useEffect, useCallback } from 'react'
import { Search, Eye, Ban, CheckCircle2, Trash2, ChevronLeft, ChevronRight, X } from 'lucide-react'
import AdminLayout   from '../../components/admin/AdminLayout'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import { adminService } from '../../services/adminService'

const STATUS_OPTIONS = [
  { value: 'all',       label: 'All Users'  },
  { value: 'active',    label: 'Active'     },
  { value: 'suspended', label: 'Suspended'  },
]

function Badge({ active }) {
  return active
    ? <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full font-medium">Suspended</span>
    : <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">Active</span>
}

function UserDetailModal({ user, onClose, onAction }) {
  if (!user) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800 dark:text-slate-100">User Details</h3>
          <button onClick={onClose} className="text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 cursor-pointer"><X size={18} /></button>
        </div>
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            {[
              ['Name', `${user.firstName} ${user.lastName}`],
              ['Email', user.email],
              ['Mobile', user.mobile || '—'],
              ['Role', user.role],
              ['Education', user.educationLevel || '—'],
              ['Status', user.isSuspended ? 'Suspended' : 'Active'],
              ['Joined', new Date(user.createdAt).toLocaleDateString('en-IN')],
              ['Videos Watched', user.watchCount ?? '—'],
              ['Completed', user.completedCount ?? '—'],
              ['Certificates', user.certCount ?? '—'],
            ].map(([k, v]) => (
              <div key={k}>
                <p className="text-xs text-gray-400 dark:text-slate-500">{k}</p>
                <p className="font-medium text-gray-800 dark:text-slate-200 truncate">{String(v)}</p>
              </div>
            ))}
          </div>
          {user.suspendReason && (
            <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-3 mt-2">
              <p className="text-xs text-red-500 font-medium">Suspension reason</p>
              <p className="text-sm text-red-700 dark:text-red-400 mt-0.5">{user.suspendReason}</p>
            </div>
          )}
        </div>
        <div className="flex gap-2 mt-5 pt-4 border-t dark:border-slate-700">
          {user.isSuspended ? (
            <button onClick={() => onAction('reactivate', user)} className="flex-1 py-2 bg-green-500 text-white text-sm rounded-xl hover:bg-green-600 cursor-pointer">Reactivate</button>
          ) : (
            <button onClick={() => onAction('suspend', user)} className="flex-1 py-2 bg-amber-500 text-white text-sm rounded-xl hover:bg-amber-600 cursor-pointer">Suspend</button>
          )}
          <button onClick={() => onAction('delete', user)} className="flex-1 py-2 bg-red-500 text-white text-sm rounded-xl hover:bg-red-600 cursor-pointer">Delete</button>
        </div>
      </div>
    </div>
  )
}

function AdminUsers() {
  const [users,       setUsers]       = useState([])
  const [total,       setTotal]       = useState(0)
  const [page,        setPage]        = useState(1)
  const [pages,       setPages]       = useState(1)
  const [search,      setSearch]      = useState('')
  const [status,      setStatus]      = useState('all')
  const [loading,     setLoading]     = useState(true)
  const [viewUser,    setViewUser]    = useState(null)
  const [confirm,     setConfirm]     = useState(null)   // { action, user }
  const [suspReason,  setSuspReason]  = useState('')
  const [acting,      setActing]      = useState(false)
  const [toast,       setToast]       = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await adminService.listUsers({ page, search, status })
      setUsers(data.users)
      setTotal(data.total)
      setPages(data.pages)
    } catch { /* silent */ }
    finally { setLoading(false) }
  }, [page, search, status])

  useEffect(() => { load() }, [load])

  const handleAction = (action, user) => {
    setViewUser(null)
    setConfirm({ action, user })
    setSuspReason('')
  }

  const handleConfirm = async () => {
    if (!confirm) return
    setActing(true)
    try {
      if (confirm.action === 'suspend')     await adminService.suspendUser(confirm.user._id, suspReason)
      if (confirm.action === 'reactivate')  await adminService.reactivateUser(confirm.user._id)
      if (confirm.action === 'delete')      await adminService.deleteUser(confirm.user._id)
      showToast(`User ${confirm.action}d successfully.`)
      setConfirm(null)
      load()
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed.', 'error')
    } finally { setActing(false) }
  }

  const handleSearch = (e) => { e.preventDefault(); setPage(1); load() }

  return (
    <AdminLayout title="User Management">
      <div className="max-w-6xl mx-auto space-y-4">

        {toast && (
          <div className={`text-sm px-4 py-2.5 rounded-xl border ${toast.type === 'error' ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800' : 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800'}`}>
            {toast.msg}
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email…"
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 rounded-xl outline-none focus:border-[#0866D9]" />
            </div>
            <button type="submit" className="px-4 py-2.5 bg-[#0866D9] text-white text-sm rounded-xl hover:bg-[#0752b0] cursor-pointer">Search</button>
          </form>
          <div className="flex gap-1">
            {STATUS_OPTIONS.map(opt => (
              <button key={opt.value} onClick={() => { setStatus(opt.value); setPage(1) }}
                className={`px-3 py-2 text-xs rounded-xl border font-medium cursor-pointer transition-all
                ${status === opt.value ? 'bg-[#0866D9] text-white border-[#0866D9]' : 'border-gray-200 dark:border-slate-600 text-gray-600 dark:text-slate-300 hover:border-[#0866D9]'}`}>
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
            <p className="text-xs text-gray-500 dark:text-slate-400">{total} student{total !== 1 ? 's' : ''} found</p>
          </div>
          {loading ? (
            <div className="p-6 text-center text-sm text-gray-400 dark:text-slate-500 animate-pulse">Loading users…</div>
          ) : users.length === 0 ? (
            <div className="p-10 text-center text-sm text-gray-400 dark:text-slate-500">No users found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-slate-700/50 text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                  <tr>
                    {['Name', 'Email', 'Education', 'Joined', 'Status', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                  {users.map(u => (
                    <tr key={u._id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-slate-100">{u.firstName} {u.lastName}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-slate-400 max-w-[180px] truncate">{u.email}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-slate-400 capitalize">{u.educationLevel || '—'}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-slate-400 whitespace-nowrap">
                        {new Date(u.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-4 py-3"><Badge active={u.isSuspended} /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => { adminService.getUser(u._id).then(d => setViewUser(d.user)) }}
                            className="p-1.5 text-gray-400 dark:text-slate-500 hover:text-[#0866D9] cursor-pointer" title="View details">
                            <Eye size={14} />
                          </button>
                          {u.isSuspended ? (
                            <button onClick={() => handleAction('reactivate', u)} className="p-1.5 text-green-500 hover:text-green-700 cursor-pointer" title="Reactivate">
                              <CheckCircle2 size={14} />
                            </button>
                          ) : (
                            <button onClick={() => handleAction('suspend', u)} className="p-1.5 text-amber-500 hover:text-amber-700 cursor-pointer" title="Suspend">
                              <Ban size={14} />
                            </button>
                          )}
                          <button onClick={() => handleAction('delete', u)} className="p-1.5 text-red-400 hover:text-red-600 cursor-pointer" title="Delete">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between text-sm">
            <p className="text-gray-500 dark:text-slate-400 text-xs">Page {page} of {pages}</p>
            <div className="flex gap-1">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                className="p-2 rounded-xl border border-gray-200 dark:border-slate-600 disabled:opacity-40 hover:border-[#0866D9] cursor-pointer text-gray-500 dark:text-slate-400">
                <ChevronLeft size={14} />
              </button>
              <button disabled={page >= pages} onClick={() => setPage(p => p + 1)}
                className="p-2 rounded-xl border border-gray-200 dark:border-slate-600 disabled:opacity-40 hover:border-[#0866D9] cursor-pointer text-gray-500 dark:text-slate-400">
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User detail modal */}
      <UserDetailModal user={viewUser} onClose={() => setViewUser(null)} onAction={handleAction} />

      {/* Suspend confirm */}
      {confirm?.action === 'suspend' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <p className="font-semibold text-gray-800 dark:text-slate-100 mb-1">Suspend {confirm.user.firstName}?</p>
            <p className="text-sm text-gray-500 dark:text-slate-400 mb-3">The user will not be able to log in until reactivated.</p>
            <textarea value={suspReason} onChange={e => setSuspReason(e.target.value)}
              placeholder="Reason (optional)" rows={2}
              className="w-full border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 rounded-xl px-3 py-2 text-sm outline-none focus:border-amber-400 mb-3 resize-none" />
            <div className="flex gap-2">
              <button onClick={() => setConfirm(null)} className="flex-1 py-2 text-sm text-gray-600 dark:text-slate-300 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 cursor-pointer">Cancel</button>
              <button onClick={handleConfirm} disabled={acting}
                className="flex-1 py-2 text-sm font-medium bg-amber-500 text-white rounded-xl hover:bg-amber-600 disabled:opacity-60 cursor-pointer">
                {acting ? 'Suspending…' : 'Suspend'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reactivate / delete confirm */}
      {confirm && confirm.action !== 'suspend' && (
        <ConfirmDialog
          open
          title={confirm.action === 'delete' ? `Delete ${confirm.user.firstName}?` : `Reactivate ${confirm.user.firstName}?`}
          message={confirm.action === 'delete'
            ? 'All progress and certificates will be permanently deleted.'
            : 'The user will be able to log in again.'}
          confirmText={confirm.action === 'delete' ? 'Delete' : 'Reactivate'}
          variant={confirm.action === 'delete' ? 'danger' : 'primary'}
          loading={acting}
          onConfirm={handleConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </AdminLayout>
  )
}

export default AdminUsers
