import { useState } from 'react'
import { Target, Pencil, Check, X } from 'lucide-react'
import { progressService } from '../../services/progressService'

function ProgressBar({ value, color = 'bg-[#0866D9]' }) {
  return (
    <div className="h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
      <div
        className={`h-full ${color} rounded-full transition-all duration-500`}
        style={{ width: `${Math.min(100, value)}%` }}
      />
    </div>
  )
}

function GoalCard({ goal, onUpdated }) {
  const [editing, setEditing]     = useState(false)
  const [videoVal, setVideoVal]   = useState(goal?.weeklyVideoTarget  || 5)
  const [minuteVal, setMinuteVal] = useState(goal?.weeklyMinuteTarget || 30)
  const [saving, setSaving]       = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await progressService.updateGoal({ weeklyVideoTarget: videoVal, weeklyMinuteTarget: minuteVal })
      onUpdated?.()
      setEditing(false)
    } catch { /* ignore */ }
    finally { setSaving(false) }
  }

  if (!goal) return null

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Target size={16} className="text-[#0866D9]" />
          <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300">Weekly Goal</h3>
        </div>
        {!editing ? (
          <button onClick={() => setEditing(true)} className="text-xs text-gray-400 dark:text-slate-500 hover:text-[#0866D9] flex items-center gap-1 cursor-pointer">
            <Pencil size={12} /> Edit
          </button>
        ) : (
          <div className="flex gap-2">
            <button onClick={handleSave} disabled={saving} className="text-xs text-green-600 hover:text-green-700 cursor-pointer"><Check size={14} /></button>
            <button onClick={() => setEditing(false)} className="text-xs text-gray-400 hover:text-red-500 cursor-pointer"><X size={14} /></button>
          </div>
        )}
      </div>

      {editing ? (
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs text-gray-500 dark:text-slate-400">Videos per week</span>
            <input type="number" min={1} max={100} value={videoVal}
              onChange={(e) => setVideoVal(Number(e.target.value))}
              className="mt-1 w-full border border-gray-200 dark:border-slate-600 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 outline-none focus:border-[#0866D9]" />
          </label>
          <label className="block">
            <span className="text-xs text-gray-500 dark:text-slate-400">Minutes per week</span>
            <input type="number" min={5} max={600} value={minuteVal}
              onChange={(e) => setMinuteVal(Number(e.target.value))}
              className="mt-1 w-full border border-gray-200 dark:border-slate-600 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 outline-none focus:border-[#0866D9]" />
          </label>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs text-gray-500 dark:text-slate-400 mb-1.5">
              <span>Videos</span>
              <span className="font-semibold text-gray-800 dark:text-slate-200">{goal.thisWeekVideos} / {goal.weeklyVideoTarget}</span>
            </div>
            <ProgressBar value={goal.videoProgress} color={goal.videoProgress >= 100 ? 'bg-green-500' : 'bg-[#0866D9]'} />
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{goal.videoProgress}% complete</p>
          </div>
          <div>
            <div className="flex justify-between text-xs text-gray-500 dark:text-slate-400 mb-1.5">
              <span>Minutes</span>
              <span className="font-semibold text-gray-800 dark:text-slate-200">{goal.thisWeekMinutes} / {goal.weeklyMinuteTarget} min</span>
            </div>
            <ProgressBar value={goal.minuteProgress} color={goal.minuteProgress >= 100 ? 'bg-green-500' : 'bg-purple-500'} />
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{goal.minuteProgress}% complete</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default GoalCard
