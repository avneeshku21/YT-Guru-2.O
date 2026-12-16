import { useState, useEffect, useRef, useCallback } from 'react'
import {
  FileText, Save, Download, Clock, CheckCircle2, Loader2,
  ChevronDown, AlertCircle,
} from 'lucide-react'
import { lmsService } from '../../services/lmsService'

/* ── Utilities ───────────────────────────────────────────────────── */

function wordCount(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}

function fmt(date) {
  if (!date) return null
  return new Date(date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

function downloadTXT(content, filename) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url  = URL.createObjectURL(blob)
  const a    = Object.assign(document.createElement('a'), { href: url, download: filename + '.txt' })
  a.click()
  URL.revokeObjectURL(url)
}

function downloadDoc(content, title, filename) {
  // Word-compatible HTML document (opens in Microsoft Word)
  const html = `<html xmlns:o='urn:schemas-microsoft-com:office:office'
xmlns:w='urn:schemas-microsoft-com:office:word'
xmlns='http://www.w3.org/TR/REC-html40'>
<head><meta charset='utf-8'><title>${title}</title>
<style>
  body  { font-family: Arial, sans-serif; font-size: 12pt; line-height: 1.6; margin: 2cm; }
  h1    { font-size: 16pt; color: #14213D; border-bottom: 1px solid #ccc; padding-bottom: 6pt; }
  pre   { font-family: 'Courier New', monospace; font-size: 10.5pt; white-space: pre-wrap; }
</style></head>
<body>
  <h1>${title}</h1>
  <pre>${content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
</body></html>`

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' })
  const url  = URL.createObjectURL(blob)
  const a    = Object.assign(document.createElement('a'), { href: url, download: filename + '.doc' })
  a.click()
  URL.revokeObjectURL(url)
}

/* ── NoteEditor ──────────────────────────────────────────────────── */

/**
 * Digital notepad below the video player.
 * - Loads the student's existing note for `youtubeId` on mount.
 * - Auto-saves 2 s after the last keystroke.
 * - Manual Save button for immediate persistence.
 * - Export dropdown: .txt or Word .doc.
 */
function NoteEditor({ youtubeId, videoTitle = '' }) {
  const [content,     setContent]     = useState('')
  const [loadingNote, setLoadingNote] = useState(true)
  const [saving,      setSaving]      = useState(false)
  const [lastSaved,   setLastSaved]   = useState(null)
  const [saveError,   setSaveError]   = useState(null)
  const [showExport,  setShowExport]  = useState(false)

  const autoSaveTimer = useRef(null)
  const latestContent = useRef('')
  const isDirty       = useRef(false)
  const exportRef     = useRef(null)

  // ── Load existing note ──────────────────────────────────────────
  useEffect(() => {
    setLoadingNote(true)
    setSaveError(null)
    setContent('')
    latestContent.current = ''
    isDirty.current = false

    lmsService
      .getNote(youtubeId)
      .then((note) => {
        if (note?.content) {
          setContent(note.content)
          latestContent.current = note.content
          setLastSaved(note.updatedAt)
        }
      })
      .catch(() => {}) // Note may not exist yet – that's fine
      .finally(() => setLoadingNote(false))
  }, [youtubeId])

  // ── Close export dropdown on outside click ──────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (exportRef.current && !exportRef.current.contains(e.target)) setShowExport(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // ── Save function ───────────────────────────────────────────────
  const doSave = useCallback(
    async (text) => {
      if (!isDirty.current) return
      setSaving(true)
      setSaveError(null)
      try {
        const note = await lmsService.saveNote(youtubeId, text, videoTitle)
        setLastSaved(note?.updatedAt || new Date())
        isDirty.current = false
      } catch {
        setSaveError('Auto-save failed — check your connection.')
      } finally {
        setSaving(false)
      }
    },
    [youtubeId, videoTitle]
  )

  // ── Handle keystrokes with debounced auto-save ──────────────────
  const handleChange = (e) => {
    const val = e.target.value
    setContent(val)
    latestContent.current = val
    isDirty.current = true
    setSaveError(null)

    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
    autoSaveTimer.current = setTimeout(() => doSave(val), 2000)
  }

  // ── Manual save ─────────────────────────────────────────────────
  const handleManualSave = () => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
    doSave(latestContent.current)
  }

  const filename = (videoTitle || 'notes')
    .replace(/[^a-z0-9]+/gi, '-')
    .toLowerCase()
    .slice(0, 50)

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
      {/* ── Toolbar ──────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/80 flex-wrap">
        <div className="flex items-center gap-2">
          <FileText size={16} className="text-[#0866D9]" />
          <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300">My Notes</h3>
          {wordCount(content) > 0 && (
            <span className="text-xs text-gray-400 dark:text-slate-500 bg-gray-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">
              {wordCount(content)} words
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Save status indicator */}
          <div className="text-xs">
            {saving ? (
              <span className="flex items-center gap-1 text-gray-400 dark:text-slate-500">
                <Loader2 size={12} className="animate-spin" /> Saving…
              </span>
            ) : lastSaved ? (
              <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                <CheckCircle2 size={12} /> Saved {fmt(lastSaved)}
              </span>
            ) : (
              <span className="flex items-center gap-1 text-gray-400 dark:text-slate-500">
                <Clock size={12} /> Not saved yet
              </span>
            )}
          </div>

          {/* Manual save */}
          <button
            onClick={handleManualSave}
            disabled={saving || loadingNote}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-gray-200 dark:border-slate-600 rounded-lg text-gray-600 dark:text-slate-300 hover:border-[#0866D9] hover:text-[#0866D9] dark:hover:border-blue-400 dark:hover:text-blue-400 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Save size={12} /> Save
          </button>

          {/* Export dropdown */}
          <div ref={exportRef} className="relative">
            <button
              onClick={() => setShowExport((s) => !s)}
              disabled={!content.trim()}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-gray-200 dark:border-slate-600 rounded-lg text-gray-600 dark:text-slate-300 hover:border-[#0866D9] hover:text-[#0866D9] dark:hover:border-blue-400 dark:hover:text-blue-400 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Download size={12} /> Export
              <ChevronDown size={11} className={`transition-transform ${showExport ? 'rotate-180' : ''}`} />
            </button>

            {showExport && (
              <div className="absolute right-0 top-full mt-1 z-30 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden min-w-[150px]">
                <button
                  onClick={() => { downloadTXT(content, filename); setShowExport(false) }}
                  className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors cursor-pointer flex items-center gap-2"
                >
                  <FileText size={13} className="text-gray-400" />
                  Download .txt
                </button>
                <button
                  onClick={() => { downloadDoc(content, videoTitle || 'Notes', filename); setShowExport(false) }}
                  className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors cursor-pointer flex items-center gap-2"
                >
                  <FileText size={13} className="text-blue-500" />
                  Download .doc
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Textarea ─────────────────────────────────────────────── */}
      {loadingNote ? (
        <div className="flex items-center justify-center py-12 gap-2 text-sm text-gray-400 dark:text-slate-500">
          <Loader2 size={16} className="animate-spin" /> Loading notes…
        </div>
      ) : (
        <textarea
          value={content}
          onChange={handleChange}
          placeholder={`Start taking notes about this video…\n\nNotes are auto-saved every 2 seconds as you type.`}
          className="w-full min-h-[220px] p-4 text-sm text-gray-800 dark:text-slate-200 bg-white dark:bg-slate-800 placeholder-gray-300 dark:placeholder-slate-600 resize-y focus:outline-none leading-relaxed"
          style={{ fontFamily: "'Courier New', Courier, monospace" }}
          spellCheck
        />
      )}

      {saveError && (
        <div className="px-4 pb-3 flex items-center gap-2 text-xs text-red-500 dark:text-red-400">
          <AlertCircle size={12} className="shrink-0" />
          {saveError}
        </div>
      )}
    </div>
  )
}

export default NoteEditor
