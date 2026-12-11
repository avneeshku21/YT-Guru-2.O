import { Flame, Zap } from 'lucide-react'

function StreakCard({ currentStreak, longestStreak, lastActiveDate }) {
  const isActiveToday = lastActiveDate === new Date().toISOString().slice(0, 10)

  return (
    <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl p-5 text-white shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Flame size={18} />
        <h3 className="text-sm font-semibold">Learning Streak</h3>
        {isActiveToday && (
          <span className="ml-auto text-xs bg-white/20 px-2 py-0.5 rounded-full">🔥 Active today</span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-3xl font-extrabold">{currentStreak}</p>
          <p className="text-sm text-white/80 mt-0.5">day streak</p>
        </div>
        <div className="border-l border-white/20 pl-4">
          <div className="flex items-center gap-1.5">
            <Zap size={14} className="text-yellow-300" />
            <p className="text-xl font-bold">{longestStreak}</p>
          </div>
          <p className="text-sm text-white/80 mt-0.5">best streak</p>
        </div>
      </div>
      {!isActiveToday && currentStreak > 0 && (
        <p className="text-xs text-white/70 mt-3">Watch a video today to keep your streak going!</p>
      )}
      {currentStreak === 0 && (
        <p className="text-xs text-white/70 mt-3">Start watching to build your streak!</p>
      )}
    </div>
  )
}

export default StreakCard
