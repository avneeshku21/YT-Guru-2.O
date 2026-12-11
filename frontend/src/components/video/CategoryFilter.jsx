function CategoryFilter({ categories, selected, onChange }) {
  const all = { _id: '', name: 'All', slug: '', icon: '🔍' }
  const list = [all, ...categories]

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
      {list.map((cat) => {
        const isActive = selected === cat.slug
        return (
          <button
            key={cat.slug}
            onClick={() => onChange(isActive ? '' : cat.slug)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap border transition-all shrink-0 cursor-pointer
              ${isActive
                ? 'bg-[#0866D9] border-[#0866D9] text-white shadow-sm'
                : 'bg-white border-gray-200 text-gray-600 hover:border-[#0866D9] hover:text-[#0866D9]'
              }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.name}</span>
          </button>
        )
      })}
    </div>
  )
}

export default CategoryFilter
