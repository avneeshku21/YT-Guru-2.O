import { useState, useEffect } from 'react'
import { Plus, Pencil, ToggleLeft, ToggleRight, Trash2, X, ChevronDown, ChevronUp } from 'lucide-react'
import AdminLayout   from '../../components/admin/AdminLayout'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import { adminService } from '../../services/adminService'

const ICONS = ['💻','🌐','🖥️','📊','🤖','🔒','🗄️','📐','🏆','🚀','📚','🧪','🔬','📱','⚙️']

function CategoryModal({ cat, onClose, onSaved }) {
  const editing = !!cat?._id
  const [form, setForm]   = useState({ name: cat?.name || '', icon: cat?.icon || '📚', description: cat?.description || '', thumbnail: cat?.thumbnail || '', sortOrder: cat?.sortOrder ?? 0 })
  const [saving, setSaving] = useState(false)
  const [error,  setError]  = useState('')

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    if (!form.name.trim()) { setError('Name is required.'); return }
    setSaving(true); setError('')
    try {
      const result = editing
        ? await adminService.updateCategory(cat._id, form)
        : await adminService.createCategory(form)
      onSaved(result.category, editing ? 'update' : 'create')
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed.')
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-gray-800 dark:text-slate-100">{editing ? 'Edit Category' : 'New Category'}</h3>
          <button onClick={onClose} className="text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 cursor-pointer"><X size={18} /></button>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 rounded-xl px-3 py-2 mb-3">{error}</p>}
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="text-xs text-gray-500 dark:text-slate-400 font-medium">Name *</label>
            <input name="name" value={form.name} onChange={handle} required
              className="mt-1 w-full border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#0866D9]" />
          </div>
          <div>
            <label className="text-xs text-gray-500 font-medium">Icon</label>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {ICONS.map(ic => (
                <button key={ic} type="button" onClick={() => setForm(f => ({ ...f, icon: ic }))}
                  className={`text-xl p-1.5 rounded-lg cursor-pointer ${form.icon === ic ? 'ring-2 ring-[#0866D9] bg-blue-50' : 'hover:bg-gray-100'}`}>
                  {ic}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500 font-medium">Description</label>
            <textarea name="description" value={form.description} onChange={handle} rows={2}
              className="mt-1 w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#0866D9] resize-none" />
          </div>
          <div>
            <label className="text-xs text-gray-500 font-medium">Thumbnail URL</label>
            <input name="thumbnail" value={form.thumbnail} onChange={handle} placeholder="https://…"
              className="mt-1 w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#0866D9]" />
          </div>
          <div>
            <label className="text-xs text-gray-500 font-medium">Sort Order</label>
            <input name="sortOrder" type="number" value={form.sortOrder} onChange={handle}
              className="mt-1 w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#0866D9]" />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 text-sm text-gray-600 rounded-xl border border-gray-200 hover:bg-gray-50 cursor-pointer">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 py-2.5 text-sm font-medium bg-[#0866D9] text-white rounded-xl hover:bg-[#0752b0] disabled:opacity-60 cursor-pointer">
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [modal,      setModal]      = useState(null)   // null | 'create' | category obj
  const [confirm,    setConfirm]    = useState(null)
  const [acting,     setActing]     = useState(false)
  const [expanded,   setExpanded]   = useState(null)
  const [toast,      setToast]      = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const load = () => {
    setLoading(true)
    adminService.listCategories()
      .then(setCategories)
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const handleSaved = (cat, op) => {
    if (op === 'create') setCategories(prev => [...prev, cat])
    else setCategories(prev => prev.map(c => c._id === cat._id ? cat : c))
    showToast(op === 'create' ? 'Category created.' : 'Category updated.')
  }

  const handleToggle = async (cat) => {
    try {
      const r = await adminService.toggleCategory(cat._id)
      setCategories(prev => prev.map(c => c._id === cat._id ? r.category : c))
      showToast(r.message)
    } catch { showToast('Failed to toggle.', 'error') }
  }

  const handleDelete = async () => {
    setActing(true)
    try {
      const r = await adminService.deleteCategory(confirm._id)
      load()
      setConfirm(null)
      showToast(r.message)
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error')
    } finally { setActing(false) }
  }

  return (
    <AdminLayout title="Category Management">
      <div className="max-w-4xl mx-auto space-y-4">

        {toast && (
          <div className={`text-sm px-4 py-2.5 rounded-xl border ${toast.type === 'error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
            {toast.msg}
          </div>
        )}

        <div className="flex justify-end">
          <button onClick={() => setModal('create')}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#0866D9] text-white text-sm font-medium rounded-xl hover:bg-[#0752b0] cursor-pointer">
            <Plus size={15} /> New Category
          </button>
        </div>

        {loading ? (
          <div className="text-center py-10 text-sm text-gray-400 animate-pulse">Loading categories…</div>
        ) : (
          <div className="space-y-3">
            {categories.map(cat => (
              <div key={cat._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center px-4 py-3.5 gap-3">
                  <span className="text-2xl shrink-0">{cat.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900">{cat.name}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cat.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {cat.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{cat.topics?.length || 0} topics · slug: {cat.slug}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => setModal(cat)} className="p-1.5 text-gray-400 hover:text-[#0866D9] cursor-pointer" title="Edit">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => handleToggle(cat)} className="p-1.5 text-gray-400 hover:text-amber-500 cursor-pointer" title="Toggle">
                      {cat.isActive ? <ToggleRight size={16} className="text-green-500" /> : <ToggleLeft size={16} />}
                    </button>
                    <button onClick={() => setConfirm(cat)} className="p-1.5 text-gray-400 hover:text-red-500 cursor-pointer" title="Delete">
                      <Trash2 size={14} />
                    </button>
                    <button onClick={() => setExpanded(expanded === cat._id ? null : cat._id)}
                      className="p-1.5 text-gray-400 hover:text-gray-600 cursor-pointer">
                      {expanded === cat._id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>
                </div>

                {/* Expanded topics */}
                {expanded === cat._id && cat.topics?.length > 0 && (
                  <div className="border-t border-gray-50 px-4 py-3">
                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-2">Topics</p>
                    <div className="space-y-1">
                      {cat.topics.map(t => (
                        <div key={t.slug} className="flex items-center justify-between py-1">
                          <div>
                            <span className="text-sm text-gray-700">{t.name}</span>
                            <span className="text-xs text-gray-400 ml-2">{t.difficulty}</span>
                          </div>
                          <span className={`text-xs px-1.5 py-0.5 rounded-full ${t.isActive !== false ? 'text-green-600 bg-green-50' : 'text-gray-400 bg-gray-100'}`}>
                            {t.isActive !== false ? 'Active' : 'Off'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <CategoryModal
          cat={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}

      <ConfirmDialog
        open={!!confirm}
        title={`Delete "${confirm?.name}"?`}
        message="If students have watched content in this category, it will be deactivated instead of deleted."
        confirmText="Delete"
        variant="danger"
        loading={acting}
        onConfirm={handleDelete}
        onCancel={() => setConfirm(null)}
      />
    </AdminLayout>
  )
}

export default AdminCategories
