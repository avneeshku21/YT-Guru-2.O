const DIFFICULTY_BADGE = {
  beginner:     'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  intermediate: 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
  advanced:     'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400',
  all:          '',
}

function TopicSelector({ topics, selected, onChange }) {
  if (!topics || topics.length === 0) return null

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-4 shadow-sm">
      <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-3">
        Select a Topic
      </p>
      <div className="flex flex-wrap gap-2">
        {topics.map((topic) => {
          const isActive = selected === topic.slug
          return (
            <button
              key={topic.slug}
              onClick={() => onChange(isActive ? '' : topic.slug)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer
                ${isActive
                  ? 'bg-[#0866D9] border-[#0866D9] text-white shadow-sm'
                  : 'bg-gray-50 dark:bg-slate-700 border-gray-200 dark:border-slate-600 text-gray-700 dark:text-slate-300 hover:border-[#0866D9] hover:text-[#0866D9] hover:bg-blue-50 dark:hover:bg-blue-900/20 dark:hover:border-blue-400 dark:hover:text-blue-400'
                }`}
            >
              <span>{topic.name}</span>
              {topic.difficulty && topic.difficulty !== 'all' && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium
                  ${isActive ? 'bg-white/20 text-white' : DIFFICULTY_BADGE[topic.difficulty] || ''}`}>
                  {topic.difficulty}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default TopicSelector
