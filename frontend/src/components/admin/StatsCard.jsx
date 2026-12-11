function StatsCard({ icon: Icon, label, value, sub, color = 'blue', loading }) {
  const colors = {
    blue:   { bg: 'bg-blue-50',   icon: 'text-[#0866D9]',  val: 'text-[#0866D9]'  },
    green:  { bg: 'bg-green-50',  icon: 'text-green-600',  val: 'text-green-700'  },
    red:    { bg: 'bg-red-50',    icon: 'text-red-500',    val: 'text-red-600'    },
    orange: { bg: 'bg-orange-50', icon: 'text-orange-500', val: 'text-orange-600' },
    purple: { bg: 'bg-purple-50', icon: 'text-purple-600', val: 'text-purple-700' },
    yellow: { bg: 'bg-yellow-50', icon: 'text-yellow-600', val: 'text-yellow-700' },
  }
  const c = colors[color] || colors.blue

  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-start gap-4">
      <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center shrink-0`}>
        {loading ? (
          <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-500 rounded-full animate-spin" />
        ) : (
          <Icon size={18} className={c.icon} />
        )}
      </div>
      <div className="min-w-0">
        {loading ? (
          <div className="space-y-1.5">
            <div className="h-6 w-12 bg-gray-200 rounded animate-pulse" />
            <div className="h-3 w-20 bg-gray-100 rounded animate-pulse" />
          </div>
        ) : (
          <>
            <p className={`text-2xl font-extrabold ${c.val}`}>{value ?? '—'}</p>
            <p className="text-sm text-gray-600 font-medium">{label}</p>
            {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
          </>
        )}
      </div>
    </div>
  )
}

export default StatsCard
