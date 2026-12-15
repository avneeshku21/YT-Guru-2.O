import { PlayCircle, CheckCircle2, Clock } from 'lucide-react'

function StatBox({ icon: Icon, iconColor, label, value, sub }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 shadow-sm">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${iconColor}`}>
        <Icon size={18} />
      </div>
      <p className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">{value}</p>
      <p className="text-sm font-medium text-gray-600 dark:text-slate-300 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{sub}</p>}
    </div>
  )
}

function StatsGrid({ totalWatched, totalCompleted, totalMinutes }) {
  const hours   = Math.floor(totalMinutes / 60)
  const mins    = totalMinutes % 60
  const timeStr = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  const completionPct = totalWatched > 0 ? Math.round((totalCompleted / totalWatched) * 100) : 0

  return (
    <div className="grid grid-cols-3 gap-4">
      <StatBox
        icon={PlayCircle} iconColor="bg-blue-50 dark:bg-blue-900/30 text-[#0866D9]"
        label="Videos Watched" value={totalWatched}
        sub="all time"
      />
      <StatBox
        icon={CheckCircle2} iconColor="bg-green-50 dark:bg-green-900/30 text-green-600"
        label="Completed" value={totalCompleted}
        sub={`${completionPct}% completion rate`}
      />
      <StatBox
        icon={Clock} iconColor="bg-purple-50 dark:bg-purple-900/30 text-purple-600"
        label="Learning Time" value={timeStr}
        sub="total estimated"
      />
    </div>
  )
}

export default StatsGrid
