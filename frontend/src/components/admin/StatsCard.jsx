function StatsCard({ icon: Icon, label, value, sub, color = 'blue', loading }) {
  const colors = {
    blue:   { bg: 'bg-blue-50 dark:bg-blue-900/30',   icon: 'text-[#0866D9]',              val: 'text-[#0866D9]'  },
    green:  { bg: 'bg-green-50 dark:bg-green-900/30',  icon: 'text-green-600',              val: 'text-green-700 dark:text-green-400'  },
    red:    { bg: 'bg-red-50 dark:bg-red-900/30',      icon: 'text-red-500',                val: 'text-red-600 dark:text-red-400'    },
    orange: { bg: 'bg-orange-50 dark:bg-orange-900/30',icon: 'text-orange-500',             val: 'text-orange-600 dark:text-orange-400' },
    purple: { bg: 'bg-purple-50 dark:bg-purple-900/30',icon: 'text-purple-600',             val: 'text-purple-700 dark:text-purple-400' },
    yellow: { bg: 'bg-yellow-50 dark:bg-yellow-900/30',icon: 'text-yellow-600',             val: 'text-yellow-700 dark:text-yellow-400' },
  }
  const c = colors[color] || colors.blue

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 shadow-sm flex items-start gap-4">
      <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center shrink-0`}>
        {loading ? (
          <div className="w-4 h-4 border-2 border-gray-300 dark:border-slate-500 border-t-gray-500 dark:border-t-slate-300 rounded-full animate-spin" />
        ) : (
          <Icon size={18} className={c.icon} />
        )}
      </div>
      <div className="min-w-0">
        {loading ? (
          <div className="space-y-1.5">
            <div className="h-6 w-12 bg-gray-200 dark:bg-slate-700 rounded animate-pulse" />
            <div className="h-3 w-20 bg-gray-100 dark:bg-slate-700/60 rounded animate-pulse" />
          </div>
        ) : (
          <>
            <p className={`text-2xl font-extrabold ${c.val}`}>{value ?? '—'}</p>
            <p className="text-sm text-gray-600 dark:text-slate-300 font-medium">{label}</p>
            {sub && <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{sub}</p>}
          </>
        )}
      </div>
    </div>
  )
}

export default StatsCard
