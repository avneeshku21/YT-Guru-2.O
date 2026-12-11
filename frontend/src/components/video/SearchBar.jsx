import { useState } from 'react'
import { Search, X } from 'lucide-react'

function SearchBar({ initialValue = '', onSearch, loading = false }) {
  const [value, setValue] = useState(initialValue)

  const submit = (e) => {
    e.preventDefault()
    onSearch(value.trim())
  }

  const clear = () => {
    setValue('')
    onSearch('')
  }

  return (
    <form onSubmit={submit} className="flex items-center gap-2 w-full">
      <div className="relative flex-1">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search for tutorials, courses, topics…"
          className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-gray-200 text-sm bg-white outline-none focus:border-[#0866D9] focus:ring-2 focus:ring-[#0866D9]/10 transition-all"
        />
        {value && (
          <button
            type="button"
            onClick={clear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X size={14} />
          </button>
        )}
      </div>
      <button
        type="submit"
        disabled={loading}
        className="px-5 py-2.5 bg-[#0866D9] text-white text-sm font-medium rounded-xl hover:bg-[#0752b0] disabled:opacity-60 transition-colors shrink-0 cursor-pointer"
      >
        {loading ? 'Searching…' : 'Search'}
      </button>
    </form>
  )
}

export default SearchBar
