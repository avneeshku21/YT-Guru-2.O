import { useState, useRef, useEffect } from 'react'
import { Search, X, Clock } from 'lucide-react'

const HISTORY_KEY = 'yt-search-history'
const MAX_HISTORY = 8

function getHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]') } catch { return [] }
}

function saveToHistory(query) {
  if (!query || query.length < 2) return
  const prev = getHistory().filter((h) => h.toLowerCase() !== query.toLowerCase())
  localStorage.setItem(HISTORY_KEY, JSON.stringify([query, ...prev].slice(0, MAX_HISTORY)))
}

function removeFromHistory(query) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(getHistory().filter((h) => h !== query)))
}

function SearchBar({ initialValue = '', onSearch, loading = false, placeholder }) {
  const [value,       setValue]      = useState(initialValue)
  const [focused,     setFocused]    = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const inputRef  = useRef(null)
  const wrapRef   = useRef(null)

  // Update suggestions whenever value or focus changes
  useEffect(() => {
    const history = getHistory()
    if (!value.trim()) {
      setSuggestions(history.slice(0, 5))
    } else {
      const filtered = history.filter((h) =>
        h.toLowerCase().includes(value.toLowerCase()) && h.toLowerCase() !== value.toLowerCase()
      )
      setSuggestions(filtered.slice(0, 5))
    }
  }, [value, focused])

  // Close dropdown on outside click
  useEffect(() => {
    function onClickOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setFocused(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const submit = (q = value) => {
    const trimmed = q.trim()
    if (!trimmed) return
    saveToHistory(trimmed)
    setFocused(false)
    setValue(trimmed)
    onSearch(trimmed)
  }

  const clear = () => {
    setValue('')
    onSearch('')
    inputRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); submit() }
    if (e.key === 'Escape') { setFocused(false); inputRef.current?.blur() }
  }

  const showDropdown = focused && suggestions.length > 0

  return (
    <div ref={wrapRef} className="relative w-full">
      {/* Input row */}
      <form onSubmit={(e) => { e.preventDefault(); submit() }} className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 pointer-events-none"
          />
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={() => setFocused(true)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || 'Search for tutorials, channels, topics…'}
            autoComplete="off"
            className={`w-full pl-10 pr-9 py-3 rounded-xl border text-sm
              bg-white dark:bg-slate-700
              text-gray-900 dark:text-slate-100
              placeholder-gray-400 dark:placeholder-slate-500
              outline-none transition-all duration-150
              ${showDropdown ? 'rounded-b-none border-b-transparent' : ''}
              border-gray-200 dark:border-slate-600
              focus:border-[#0866D9] dark:focus:border-blue-500
              focus:ring-2 focus:ring-[#0866D9]/10 dark:focus:ring-blue-500/15`}
          />
          {value && (
            <button
              type="button"
              onClick={clear}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 transition-colors"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="px-5 py-3 bg-[#0866D9] text-white text-sm font-semibold rounded-xl
            hover:bg-[#0752b0] disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
        >
          {loading ? 'Searching…' : 'Search'}
        </button>
      </form>

      {/* Suggestions dropdown */}
      {showDropdown && (
        <div className="absolute z-30 left-0 right-[88px] bg-white dark:bg-slate-700
          border border-t-0 border-gray-200 dark:border-slate-600
          rounded-b-xl shadow-lg overflow-hidden">
          {suggestions.map((s) => (
            <div
              key={s}
              className="flex items-center justify-between px-4 py-2.5
                hover:bg-gray-50 dark:hover:bg-slate-600 cursor-pointer group"
              onMouseDown={(e) => { e.preventDefault(); submit(s) }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Clock size={13} className="text-gray-400 dark:text-slate-500 shrink-0" />
                <span className="text-sm text-gray-700 dark:text-slate-200 truncate">{s}</span>
              </div>
              <button
                type="button"
                onMouseDown={(e) => { e.stopPropagation(); removeFromHistory(s); setSuggestions((p) => p.filter((x) => x !== s)) }}
                className="text-gray-300 dark:text-slate-600 hover:text-gray-500 dark:hover:text-slate-400 p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Remove from history"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default SearchBar
