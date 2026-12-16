import { useNavigate, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { LogOut, User, Mail, GraduationCap, Sparkles, Search, BarChart2, Award, BookOpen, PlayCircle, Calendar, CheckCircle2, ChevronRight, Loader2 } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { lmsService } from '../../services/lmsService'
import Logo from '../../components/Logo'
import ThemeToggle from '../../components/ThemeToggle'

const EDUCATION_LABELS = {
  school:   'School Student',
  college:  'College Student',
  graduate: 'Graduate',
  working:  'Working Professional',
  other:    'Other',
}

function InfoRow({ icon: Icon, label, value }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3 py-3 border-b border-gray-100 dark:border-slate-700 last:border-0">
      <span className="mt-0.5 text-[#0866D9]">
        <Icon size={16} />
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-400 dark:text-slate-500 mb-0.5">{label}</p>
        <p className="text-sm font-medium text-gray-800 dark:text-slate-200 truncate">{value}</p>
      </div>
    </div>
  )
}

/* ── LMS overview widget ─────────────────────────────────────────── */
function LMSWidget() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    lmsService.getDashboard()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-slate-700 flex items-center justify-center min-h-[120px]">
      <Loader2 size={20} className="animate-spin text-gray-300 dark:text-slate-600" />
    </div>
  )

  const hasActivity = data && (data.totalPlaylists > 0 || data.totalVideos > 0)

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <BookOpen size={16} className="text-[#0866D9]" />
          <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300">My Learning</h2>
        </div>
        <Link to="/playlists" className="flex items-center gap-1 text-xs text-[#0866D9] dark:text-blue-400 hover:underline font-medium">
          Manage <ChevronRight size={12} />
        </Link>
      </div>

      <div className="p-5">
        {!hasActivity ? (
          <div className="text-center py-4">
            <p className="text-sm text-gray-500 dark:text-slate-400">No playlists yet.</p>
            <Link to="/explore" className="text-xs text-[#0866D9] dark:text-blue-400 hover:underline mt-1 inline-block">
              Explore videos to get started →
            </Link>
          </div>
        ) : (
          <>
            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[
                { label: 'Playlists',  value: data.totalPlaylists,                     icon: BookOpen },
                { label: 'Learning',   value: data.totalVideos - data.completedVideos, icon: PlayCircle },
                { label: 'Completed',  value: data.completedVideos,                    icon: CheckCircle2 },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="text-center bg-gray-50 dark:bg-slate-700/40 rounded-xl py-3">
                  <Icon size={15} className="text-[#0866D9] mx-auto mb-1" />
                  <p className="text-lg font-bold text-gray-900 dark:text-slate-100">{value}</p>
                  <p className="text-xs text-gray-400 dark:text-slate-500">{label}</p>
                </div>
              ))}
            </div>

            {/* Upcoming deadlines */}
            {data.upcomingDeadlines?.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                  Due this week
                </p>
                <div className="space-y-2">
                  {data.upcomingDeadlines.slice(0, 2).map((v) => (
                    <Link
                      key={v.youtubeId}
                      to={`/watch/${v.youtubeId}`}
                      className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors group"
                    >
                      <Calendar size={13} className={`shrink-0 ${v.daysLeft === 0 ? 'text-red-500' : v.daysLeft <= 2 ? 'text-amber-500' : 'text-gray-400'}`} />
                      <p className="text-xs text-gray-700 dark:text-slate-300 line-clamp-1 flex-1 group-hover:text-[#0866D9]">{v.title}</p>
                      <span className={`text-xs font-medium shrink-0 ${v.daysLeft === 0 ? 'text-red-500' : v.daysLeft <= 2 ? 'text-amber-500' : 'text-gray-400 dark:text-slate-500'}`}>
                        {v.daysLeft === 0 ? 'Today' : `${v.daysLeft}d`}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Currently learning */}
            {data.currentlyLearning?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                  Continue learning
                </p>
                <div className="space-y-1.5">
                  {data.currentlyLearning.slice(0, 3).map((v) => (
                    <Link
                      key={v.youtubeId}
                      to={`/watch/${v.youtubeId}`}
                      className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors group"
                    >
                      {v.thumbnail
                        ? <img src={v.thumbnail} alt="" className="w-10 h-7 object-cover rounded-md shrink-0" />
                        : <PlayCircle size={16} className="text-gray-300 shrink-0" />
                      }
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-700 dark:text-slate-300 line-clamp-1 group-hover:text-[#0866D9]">{v.title}</p>
                        <p className="text-[10px] text-gray-400 dark:text-slate-500 truncate">{v.playlistName}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ')
  const initials = [user?.firstName?.[0], user?.lastName?.[0]].filter(Boolean).join('').toUpperCase()

  // Time-based greeting in Indian Standard Time (UTC+5:30)
  const istHour = new Date(Date.now() + 5.5 * 60 * 60 * 1000).getUTCHours()
  const greeting =
    istHour >= 5  && istHour < 12 ? '🌅 Good Morning'   :
    istHour >= 12 && istHour < 17 ? '☀️ Good Afternoon' :
    istHour >= 17 && istHour < 21 ? '🌆 Good Evening'   :
                                    '🌙 Good Night'

  return (
    <div className="min-h-screen bg-[#f5f7fa] dark:bg-slate-900">
      {/* ── Top nav ── */}
      <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Logo size="sm" />
          <div className="flex items-center gap-1">
            <ThemeToggle />
            {/* Profile avatar link */}
            <Link
              to="/profile"
              title="My Profile"
              className="w-8 h-8 rounded-full bg-gradient-to-br from-[#14213D] to-[#0866D9] flex items-center justify-center text-xs font-bold text-white hover:opacity-90 transition-opacity cursor-pointer ml-1"
            >
              {initials || <User size={14} />}
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* â”€â”€ Welcome banner â”€â”€ */}
        <div className="bg-gradient-to-r from-[#14213D] to-[#0866D9] rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold shrink-0">
                {initials || '?'}
              </div>
              <div>
                <p className="text-white/70 text-sm mb-0.5">{greeting}</p>
                <h1 className="text-2xl font-bold">{fullName}</h1>
                <span className="inline-block mt-1.5 text-xs font-medium bg-white/20 px-2.5 py-0.5 rounded-full capitalize">
                  {user?.role}
                </span>
              </div>
            </div>
            <Link
              to="/profile"
              className="hidden sm:flex items-center gap-2 text-xs font-semibold bg-white/15 hover:bg-white/25 text-white px-4 py-2 rounded-xl transition-colors shrink-0"
            >
              <User size={14} /> View Profile
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">

          {/* â”€â”€ Profile card â”€â”€ */}
          <Link
            to="/profile"
            className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col gap-3 hover:border-[#0866D9] hover:shadow-md transition-all group lg:col-span-1"
          >
            <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300 group-hover:text-[#0866D9] transition-colors">
              My Profile
            </h2>
            <div className="flex-1">
              <InfoRow icon={User}          label="Full Name"       value={fullName} />
              <InfoRow icon={Mail}          label="Email"           value={user?.email} />
              <InfoRow icon={GraduationCap} label="Education Level" value={EDUCATION_LABELS[user?.educationLevel]} />
              {user?.interests?.length > 0 && (
                <div className="flex items-start gap-3 py-3">
                  <span className="mt-0.5 text-[#0866D9]"><Sparkles size={16} /></span>
                  <div>
                    <p className="text-xs text-gray-400 dark:text-slate-500 mb-1.5">Learning Interests</p>
                    <div className="flex flex-wrap gap-1.5">
                      {user.interests.slice(0, 3).map((i) => (
                        <span key={i} className="text-xs px-2.5 py-1 bg-blue-50 dark:bg-blue-900/30 text-[#0866D9] dark:text-blue-400 rounded-full font-medium">
                          {i}
                        </span>
                      ))}
                      {user.interests.length > 3 && (
                        <span className="text-xs px-2.5 py-1 bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400 rounded-full font-medium">
                          +{user.interests.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <span className="text-xs text-[#0866D9] dark:text-blue-400 font-medium">Edit profile &#8594;</span>
          </Link>

          {/* ── My Playlists card ── */}
          <Link
            to="/playlists"
            className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col items-center justify-center text-center gap-3 min-h-[150px] hover:border-[#0866D9] hover:shadow-md transition-all group"
          >
            <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center group-hover:bg-[#0866D9] transition-colors">
              <BookOpen size={22} className="text-[#0866D9] group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 dark:text-slate-200">My Playlists</p>
              <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">Manage your learning playlists</p>
            </div>
          </Link>

          {/* ── Explore videos card ── */}
          <Link
            to="/explore"
            className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col items-center justify-center text-center gap-3 min-h-[180px] hover:border-[#0866D9] hover:shadow-md transition-all group"
          >
            <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center group-hover:bg-[#0866D9] transition-colors">
              <Search size={22} className="text-[#0866D9] group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 dark:text-slate-200">Explore Videos</p>
              <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">Search & discover educational content</p>
            </div>
          </Link>

          {/* â”€â”€ Analytics card â”€â”€ */}
          <Link
            to="/analytics"
            className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col items-center justify-center text-center gap-3 min-h-[150px] hover:border-[#0866D9] hover:shadow-md transition-all group"
          >
            <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center group-hover:bg-[#0866D9] transition-colors">
              <BarChart2 size={22} className="text-[#0866D9] group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 dark:text-slate-200">My Analytics</p>
              <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">Streaks, stats & learning goals</p>
            </div>
          </Link>

          {/* â”€â”€ Certificates card â”€â”€ */}
          <Link
            to="/certificates"
            className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col items-center justify-center text-center gap-3 min-h-[150px] hover:border-yellow-400 hover:shadow-md transition-all group"
          >
            <div className="w-12 h-12 rounded-full bg-yellow-50 dark:bg-yellow-900/20 flex items-center justify-center group-hover:bg-yellow-400 transition-colors">
              <Award size={22} className="text-yellow-500 group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 dark:text-slate-200">Certificates</p>
              <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">View & download your certificates</p>
            </div>
          </Link>

        </div>

        {/* ── LMS learning overview ── */}
        <LMSWidget />

      </main>
    </div>
  )
}

export default Dashboard
