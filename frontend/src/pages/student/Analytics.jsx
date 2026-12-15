import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, BarChart2 } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { progressService } from '../../services/progressService'
import Logo from '../../components/Logo'
import ThemeToggle from '../../components/ThemeToggle'
import StreakCard from '../../components/analytics/StreakCard'
import StatsGrid  from '../../components/analytics/StatsGrid'
import GoalCard   from '../../components/analytics/GoalCard'
import { WeeklyBarChart, MonthlyAreaChart } from '../../components/analytics/ActivityChart'

function TopNav({ onLogout }) {
  return (
    <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <Link to="/dashboard"><Logo size="sm" /></Link>
        <nav className="hidden sm:flex items-center gap-1 text-sm">
          <Link to="/dashboard"  className="px-3 py-1.5 text-gray-500 dark:text-slate-400 hover:text-[#0866D9] rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20">Dashboard</Link>
          <Link to="/explore"    className="px-3 py-1.5 text-gray-500 dark:text-slate-400 hover:text-[#0866D9] rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20">Explore</Link>
          <span className="px-3 py-1.5 text-[#0866D9] dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-lg font-medium">Analytics</span>
        </nav>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button onClick={onLogout} className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer">
            <LogOut size={15} /><span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  )
}

function Skeleton({ h = 'h-32' }) {
  return <div className={`bg-gray-100 dark:bg-slate-700 rounded-2xl animate-pulse ${h}`} />
}

function Analytics() {
  const { logout } = useAuth()
  const navigate   = useNavigate()
  const [analytics, setAnalytics] = useState(null)
  const [goal,      setGoal]      = useState(null)
  const [loading,   setLoading]   = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const [a, g] = await Promise.all([progressService.getAnalytics(), progressService.getGoal()])
      setAnalytics(a)
      setGoal(g)
    } catch { /* silent */ }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleLogout = async () => { await logout(); navigate('/login', { replace: true }) }

  return (
    <div className="min-h-screen bg-[#f5f7fa] dark:bg-slate-900">
      <TopNav onLogout={handleLogout} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart2 size={18} className="text-[#0866D9]" />
            <h1 className="text-xl font-bold text-gray-800 dark:text-slate-100">My Learning Analytics</h1>
          </div>
          <Link to="/certificates" className="text-sm text-[#0866D9] dark:text-blue-400 hover:underline font-medium">
            My Certificates →
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            <Skeleton h="h-32" />
            <div className="grid grid-cols-3 gap-4"><Skeleton /><Skeleton /><Skeleton /></div>
            <div className="grid grid-cols-2 gap-4"><Skeleton h="h-48" /><Skeleton h="h-48" /></div>
          </div>
        ) : !analytics ? (
          <div className="text-center py-16 text-gray-400 dark:text-slate-500">Could not load analytics.</div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <StreakCard
                currentStreak={analytics.currentStreak}
                longestStreak={analytics.longestStreak}
                lastActiveDate={analytics.lastActiveDate}
              />
              <GoalCard goal={goal} onUpdated={load} />
            </div>

            <StatsGrid
              totalWatched={analytics.totalWatched}
              totalCompleted={analytics.totalCompleted}
              totalMinutes={analytics.totalMinutes}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <WeeklyBarChart  data={analytics.weekly}  />
              <MonthlyAreaChart data={analytics.monthly} />
            </div>

            {analytics.topCategories.length > 0 && (
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 shadow-sm">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-4">Top Categories</h3>
                <div className="space-y-3">
                  {analytics.topCategories.map((cat) => {
                    const max = analytics.topCategories[0].count
                    return (
                      <div key={cat.name}>
                        <div className="flex justify-between text-xs text-gray-500 dark:text-slate-400 mb-1">
                          <span>{cat.name}</span>
                          <span className="font-medium text-gray-700 dark:text-slate-300">{cat.count} video{cat.count !== 1 ? 's' : ''}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 dark:bg-slate-700 rounded-full">
                          <div className="h-full bg-[#0866D9] rounded-full" style={{ width: `${(cat.count / max) * 100}%` }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default Analytics
