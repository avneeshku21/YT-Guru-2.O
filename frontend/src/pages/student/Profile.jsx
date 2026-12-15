import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LogOut, User, Mail, Phone, GraduationCap, Sparkles,
  BarChart2, Award, Flame, Clock, PlayCircle, CheckCircle2,
  Pencil, Lock, ChevronRight, Save, X, Eye, EyeOff,
  BookOpen, Target, Shield,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { authService } from '../../services/authService'
import { progressService, certificateService } from '../../services/progressService'
import Logo from '../../components/Logo'
import ThemeToggle from '../../components/ThemeToggle'

// ── Constants ─────────────────────────────────────────────────────────────
const EDUCATION_LABELS = {
  school: 'School Student', college: 'College Student',
  graduate: 'Graduate', working: 'Working Professional', other: 'Other',
}
const EDUCATION_OPTIONS = Object.entries(EDUCATION_LABELS).map(([value, label]) => ({ value, label }))
const INTERESTS_LIST = [
  'Programming', 'Web Development', 'Data Science',
  'Artificial Intelligence', 'Machine Learning', 'Computer Science',
]
const TABS = [
  { id: 'overview',  label: 'Overview',       icon: User },
  { id: 'personal',  label: 'Personal Info',  icon: Pencil },
  { id: 'prefs',     label: 'Preferences',    icon: Target },
  { id: 'settings',  label: 'Account',        icon: Shield },
]

// ── Shared helpers ────────────────────────────────────────────────────────
function formatTime(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

function getInitials(firstName = '', lastName = '') {
  return `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase() || '?'
}

// ── NavBar ────────────────────────────────────────────────────────────────
function TopNav({ onLogout }) {
  return (
    <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <Link to="/dashboard"><Logo size="sm" /></Link>
        <nav className="hidden sm:flex items-center gap-1 text-sm">
          <Link to="/dashboard" className="px-3 py-1.5 text-gray-500 dark:text-slate-400 hover:text-[#0866D9] rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20">Dashboard</Link>
          <Link to="/explore"   className="px-3 py-1.5 text-gray-500 dark:text-slate-400 hover:text-[#0866D9] rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20">Explore</Link>
          <span className="px-3 py-1.5 text-[#0866D9] dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-lg font-medium">Profile</span>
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

// ── Hero Section ──────────────────────────────────────────────────────────
function ProfileHero({ user }) {
  const initials = getInitials(user?.firstName, user?.lastName)
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ')
  const joined   = user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : ''

  return (
    <div className="bg-gradient-to-r from-[#14213D] via-[#0a3a7a] to-[#0866D9] rounded-2xl p-6 sm:p-8 text-white shadow-lg">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
        {/* Avatar */}
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/20 flex items-center justify-center text-3xl font-bold shrink-0 border-2 border-white/30">
          {initials}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${user?.isSuspended ? 'bg-red-500/30 text-red-200' : 'bg-green-500/30 text-green-200'}`}>
              ● {user?.isSuspended ? 'Suspended' : 'Active Student'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold leading-tight">{fullName}</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-white/70 text-sm">
            <span className="flex items-center gap-1.5"><Mail size={13} /> {user?.email}</span>
            {user?.educationLevel && (
              <span className="flex items-center gap-1.5"><GraduationCap size={13} /> {EDUCATION_LABELS[user.educationLevel] || user.educationLevel}</span>
            )}
            {joined && <span className="flex items-center gap-1.5">📅 Joined {joined}</span>}
          </div>
        </div>

        {/* Right info box */}
        {(user?.collegeName || user?.courseName) && (
          <div className="hidden lg:block bg-white/10 rounded-xl p-4 text-sm space-y-1.5 min-w-[200px]">
            {user.collegeName && (
              <div>
                <p className="text-white/50 text-xs">Institution</p>
                <p className="font-medium">{user.collegeName}</p>
              </div>
            )}
            {user.courseName && (
              <div>
                <p className="text-white/50 text-xs">Course</p>
                <p className="font-medium">{user.courseName}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Tab Navigation ────────────────────────────────────────────────────────
function TabNav({ active, onChange }) {
  return (
    <div className="flex gap-1 bg-white dark:bg-slate-800 rounded-2xl p-1.5 border border-gray-100 dark:border-slate-700 shadow-sm">
      {TABS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer flex-1 justify-center sm:justify-start
            ${active === id
              ? 'bg-[#0866D9] text-white shadow-sm'
              : 'text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700 hover:text-gray-700 dark:hover:text-slate-200'
            }`}
        >
          <Icon size={15} className="shrink-0" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  )
}

// ── Overview Tab ──────────────────────────────────────────────────────────
function StatCard({ icon: Icon, iconBg, value, label, sub }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 shadow-sm">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${iconBg}`}>
        <Icon size={18} />
      </div>
      <p className="text-2xl font-extrabold text-gray-900 dark:text-slate-100">{value ?? '—'}</p>
      <p className="text-sm font-medium text-gray-600 dark:text-slate-300 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{sub}</p>}
    </div>
  )
}

function OverviewTab({ analytics, certCount, goal, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[1,2,3,4,5,6].map((i) => (
          <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 h-28 animate-pulse" />
        ))}
      </div>
    )
  }

  const hours = analytics ? Math.floor(analytics.totalMinutes / 60) : 0
  const mins  = analytics ? analytics.totalMinutes % 60 : 0
  const timeStr = hours > 0 ? `${hours}h ${mins}m` : `${analytics?.totalMinutes ?? 0}m`

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard
          icon={PlayCircle} iconBg="bg-blue-50 dark:bg-blue-900/30 text-[#0866D9]"
          value={analytics?.totalWatched ?? 0} label="Videos Watched" sub="all time"
        />
        <StatCard
          icon={CheckCircle2} iconBg="bg-green-50 dark:bg-green-900/30 text-green-600"
          value={analytics?.totalCompleted ?? 0} label="Completed"
          sub={analytics?.totalWatched ? `${Math.round((analytics.totalCompleted / analytics.totalWatched) * 100)}% rate` : ''}
        />
        <StatCard
          icon={Clock} iconBg="bg-purple-50 dark:bg-purple-900/30 text-purple-600"
          value={timeStr} label="Learning Time" sub="total estimated"
        />
        <StatCard
          icon={Flame} iconBg="bg-orange-50 dark:bg-orange-900/30 text-orange-500"
          value={analytics?.currentStreak ?? 0} label="Day Streak" sub={`Best: ${analytics?.longestStreak ?? 0} days`}
        />
        <StatCard
          icon={Award} iconBg="bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600"
          value={certCount ?? 0} label="Certificates" sub="earned"
        />
        <StatCard
          icon={Target} iconBg="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600"
          value={goal ? `${goal.videoProgress}%` : '—'} label="Weekly Goal" sub={goal ? `${goal.thisWeekVideos}/${goal.weeklyVideoTarget} videos` : ''}
        />
      </div>

      {/* Top categories */}
      {analytics?.topCategories?.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-4 flex items-center gap-2">
            <BookOpen size={15} className="text-[#0866D9]" /> Top Learning Categories
          </h3>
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
                    <div className="h-full bg-[#0866D9] rounded-full transition-all" style={{ width: `${(cat.count / max) * 100}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="flex gap-3 flex-wrap">
        <Link to="/analytics" className="flex items-center gap-2 text-sm text-[#0866D9] dark:text-blue-400 font-medium hover:underline">
          <BarChart2 size={15} /> View full analytics <ChevronRight size={14} />
        </Link>
        <Link to="/certificates" className="flex items-center gap-2 text-sm text-[#0866D9] dark:text-blue-400 font-medium hover:underline">
          <Award size={15} /> View certificates <ChevronRight size={14} />
        </Link>
      </div>
    </div>
  )
}

// ── Personal Info Tab ─────────────────────────────────────────────────────
function FieldGroup({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">{label}</p>
      <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{value || '—'}</p>
    </div>
  )
}

function PersonalTab({ user, onSave }) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    firstName:      user?.firstName    || '',
    lastName:       user?.lastName     || '',
    gender:         user?.gender       || '',
    mobile:         user?.mobile       || '',
    educationLevel: user?.educationLevel || '',
    grade:          user?.grade        || '',
    collegeName:    user?.collegeName  || '',
    courseName:     user?.courseName   || '',
    passoutYear:    user?.passoutYear  || '',
  })
  const [saving,  setSaving]  = useState(false)
  const [status,  setStatus]  = useState(null)

  // Keep form in sync when user refreshes
  useEffect(() => {
    if (!editing) {
      setForm({
        firstName: user?.firstName || '', lastName: user?.lastName || '',
        gender: user?.gender || '', mobile: user?.mobile || '',
        educationLevel: user?.educationLevel || '', grade: user?.grade || '',
        collegeName: user?.collegeName || '', courseName: user?.courseName || '',
        passoutYear: user?.passoutYear || '',
      })
    }
  }, [user, editing])

  const handle = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }))
    setStatus(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.firstName.trim()) { setStatus({ type: 'error', text: 'First name is required.' }); return }
    setSaving(true)
    setStatus(null)
    try {
      await onSave(form)
      setStatus({ type: 'success', text: 'Profile updated successfully!' })
      setEditing(false)
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Failed to update profile.' })
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'w-full px-3 py-2.5 rounded-xl border text-sm bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 border-gray-200 dark:border-slate-600 focus:border-[#0866D9] focus:ring-2 focus:ring-[#0866D9]/10 outline-none'

  if (!editing) {
    return (
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <User size={15} className="text-[#0866D9]" />
              <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300">Personal & Contact</h3>
            </div>
            <button onClick={() => setEditing(true)}
              className="flex items-center gap-1.5 text-xs font-medium text-[#0866D9] dark:text-blue-400 hover:text-[#0752b0] cursor-pointer">
              <Pencil size={12} /> Edit Profile
            </button>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FieldGroup label="First Name"  value={user?.firstName} />
            <FieldGroup label="Last Name"   value={user?.lastName} />
            <FieldGroup label="Email"       value={user?.email} />
            <FieldGroup label="Mobile"      value={user?.mobile} />
            <FieldGroup label="Gender"      value={user?.gender ? { male: 'Male', female: 'Female', prefer_not: 'Prefer Not to Say' }[user.gender] : ''} />
            <FieldGroup label="Education"   value={EDUCATION_LABELS[user?.educationLevel] || ''} />
            {user?.collegeName  && <FieldGroup label="College / University" value={user.collegeName} />}
            {user?.courseName   && <FieldGroup label="Course"               value={user.courseName} />}
            {user?.passoutYear  && <FieldGroup label="Passout Year"         value={user.passoutYear} />}
            {user?.grade        && <FieldGroup label="Grade"                value={user.grade} />}
          </div>
        </div>

        {status && (
          <div className={`text-sm px-4 py-3 rounded-xl border ${status.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800'}`}>
            {status.text}
          </div>
        )}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <Pencil size={15} className="text-[#0866D9]" />
            <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300">Edit Profile</h3>
          </div>
          <button type="button" onClick={() => { setEditing(false); setStatus(null) }}
            className="text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-slate-400 block mb-1">First Name *</label>
              <input name="firstName" value={form.firstName} onChange={handle} required className={inputCls} placeholder="First name" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-slate-400 block mb-1">Last Name</label>
              <input name="lastName" value={form.lastName} onChange={handle} className={inputCls} placeholder="Last name" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-slate-400 block mb-1">Mobile Number</label>
              <input name="mobile" value={form.mobile} onChange={handle} className={inputCls} placeholder="+91 XXXXX XXXXX" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-slate-400 block mb-1">Gender</label>
              <select name="gender" value={form.gender} onChange={handle} className={inputCls}>
                <option value="">Prefer not to say</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="prefer_not">Prefer Not to Say</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-slate-400 block mb-1">Education Level</label>
            <select name="educationLevel" value={form.educationLevel} onChange={handle} className={inputCls}>
              <option value="">Select education level</option>
              {EDUCATION_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          {form.educationLevel === 'school' && (
            <div>
              <label className="text-xs font-medium text-gray-500 dark:text-slate-400 block mb-1">Grade</label>
              <select name="grade" value={form.grade} onChange={handle} className={inputCls}>
                <option value="">Select grade</option>
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={`grade_${i + 1}`}>Grade {i + 1}</option>
                ))}
              </select>
            </div>
          )}

          {['college', 'graduate'].includes(form.educationLevel) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-slate-400 block mb-1">College / University</label>
                <input name="collegeName" value={form.collegeName} onChange={handle} className={inputCls} placeholder="e.g. Delhi University" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-slate-400 block mb-1">Course / Branch</label>
                <input name="courseName" value={form.courseName} onChange={handle} className={inputCls} placeholder="e.g. B.Tech CSE" />
              </div>
              {form.educationLevel === 'college' && (
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-slate-400 block mb-1">Passout Year</label>
                  <select name="passoutYear" value={form.passoutYear} onChange={handle} className={inputCls}>
                    <option value="">Select year</option>
                    {Array.from({ length: 11 }, (_, i) => { const y = new Date().getFullYear() + 5 - i; return <option key={y} value={String(y)}>{y}</option> })}
                  </select>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {status && (
        <div className={`text-sm px-4 py-3 rounded-xl border ${status.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800'}`}>
          {status.text}
        </div>
      )}

      <div className="flex gap-3">
        <button type="submit" disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#0866D9] text-white text-sm font-semibold rounded-xl hover:bg-[#0752b0] disabled:opacity-60 cursor-pointer">
          <Save size={15} /> {saving ? 'Saving…' : 'Save Changes'}
        </button>
        <button type="button" onClick={() => { setEditing(false); setStatus(null) }}
          className="px-5 py-2.5 text-sm text-gray-600 dark:text-slate-300 rounded-xl border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer">
          Cancel
        </button>
      </div>
    </form>
  )
}

// ── Preferences Tab ───────────────────────────────────────────────────────
function PreferencesTab({ user, goal, onSaveProfile, onSaveGoal }) {
  const [interests, setInterests] = useState(user?.interests || [])
  const [videoGoal, setVideoGoal] = useState(goal?.weeklyVideoTarget || 5)
  const [minuteGoal, setMinuteGoal] = useState(goal?.weeklyMinuteTarget || 30)
  const [savingPref, setSavingPref] = useState(false)
  const [savingGoal, setSavingGoal] = useState(false)
  const [prefStatus, setPrefStatus] = useState(null)
  const [goalStatus, setGoalStatus] = useState(null)

  // Keep in sync when parent data loads
  useEffect(() => {
    setInterests(user?.interests || [])
  }, [user])
  useEffect(() => {
    if (goal) { setVideoGoal(goal.weeklyVideoTarget); setMinuteGoal(goal.weeklyMinuteTarget) }
  }, [goal])

  const toggleInterest = (item) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    )
    setPrefStatus(null)
  }

  const handleSavePrefs = async () => {
    setSavingPref(true)
    setPrefStatus(null)
    try {
      await onSaveProfile({ ...user, interests })
      setPrefStatus({ type: 'success', text: 'Preferences saved!' })
    } catch (err) {
      setPrefStatus({ type: 'error', text: err.response?.data?.message || 'Failed to save.' })
    } finally {
      setSavingPref(false)
    }
  }

  const handleSaveGoal = async () => {
    setSavingGoal(true)
    setGoalStatus(null)
    try {
      await onSaveGoal({ weeklyVideoTarget: videoGoal, weeklyMinuteTarget: minuteGoal })
      setGoalStatus({ type: 'success', text: 'Learning goal updated!' })
    } catch (err) {
      setGoalStatus({ type: 'error', text: err.response?.data?.message || 'Failed to save goal.' })
    } finally {
      setSavingGoal(false)
    }
  }

  const inputCls = 'w-full px-3 py-2.5 rounded-xl border text-sm bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 border-gray-200 dark:border-slate-600 focus:border-[#0866D9] outline-none'

  return (
    <div className="space-y-5">
      {/* Interests */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles size={15} className="text-[#0866D9]" />
          <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300">Learning Interests</h3>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          {INTERESTS_LIST.map((item) => (
            <button key={item} onClick={() => toggleInterest(item)}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium border transition-all cursor-pointer
                ${interests.includes(item)
                  ? 'bg-[#0866D9] border-[#0866D9] text-white shadow-sm'
                  : 'bg-gray-50 dark:bg-slate-700 border-gray-200 dark:border-slate-600 text-gray-600 dark:text-slate-300 hover:border-[#0866D9] hover:text-[#0866D9] dark:hover:border-blue-400 dark:hover:text-blue-400'
                }`}>
              {item}
            </button>
          ))}
        </div>
        {prefStatus && (
          <div className={`text-sm px-4 py-2.5 rounded-xl border mb-3 ${prefStatus.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800'}`}>
            {prefStatus.text}
          </div>
        )}
        <button onClick={handleSavePrefs} disabled={savingPref}
          className="flex items-center gap-2 px-4 py-2 bg-[#0866D9] text-white text-sm font-semibold rounded-xl hover:bg-[#0752b0] disabled:opacity-60 cursor-pointer">
          <Save size={13} /> {savingPref ? 'Saving…' : 'Save Interests'}
        </button>
      </div>

      {/* Weekly Goal */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <Target size={15} className="text-[#0866D9]" />
          <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300">Weekly Learning Goal</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-slate-400 block mb-1">Videos per week</label>
            <input type="number" min={1} max={100} value={videoGoal} onChange={(e) => { setVideoGoal(Number(e.target.value)); setGoalStatus(null) }} className={inputCls} />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-slate-400 block mb-1">Minutes per week</label>
            <input type="number" min={5} max={600} value={minuteGoal} onChange={(e) => { setMinuteGoal(Number(e.target.value)); setGoalStatus(null) }} className={inputCls} />
          </div>
        </div>
        {goal && (
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3 text-xs text-[#0866D9] dark:text-blue-400 mb-3 font-medium">
            This week: {goal.thisWeekVideos}/{goal.weeklyVideoTarget} videos · {goal.thisWeekMinutes}/{goal.weeklyMinuteTarget} min
          </div>
        )}
        {goalStatus && (
          <div className={`text-sm px-4 py-2.5 rounded-xl border mb-3 ${goalStatus.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800'}`}>
            {goalStatus.text}
          </div>
        )}
        <button onClick={handleSaveGoal} disabled={savingGoal}
          className="flex items-center gap-2 px-4 py-2 bg-[#0866D9] text-white text-sm font-semibold rounded-xl hover:bg-[#0752b0] disabled:opacity-60 cursor-pointer">
          <Save size={13} /> {savingGoal ? 'Saving…' : 'Update Goal'}
        </button>
      </div>
    </div>
  )
}

// ── Account / Settings Tab ────────────────────────────────────────────────
function PasswordInput({ label, name, value, onChange, showToggle, show, onToggle, placeholder }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-500 dark:text-slate-400 block mb-1">{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          name={name} value={value} onChange={onChange}
          placeholder={placeholder}
          className="w-full pl-3 pr-10 py-2.5 rounded-xl border text-sm bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 border-gray-200 dark:border-slate-600 focus:border-[#0866D9] focus:ring-2 focus:ring-[#0866D9]/10 outline-none"
        />
        {showToggle && (
          <button type="button" onClick={onToggle}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300">
            {show ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        )}
      </div>
    </div>
  )
}

function SettingsTab({ onLogout }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [show, setShow]   = useState({ current: false, next: false, confirm: false })
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState(null)

  const handle = (e) => { setForm((p) => ({ ...p, [e.target.name]: e.target.value })); setStatus(null) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      setStatus({ type: 'error', text: 'All password fields are required.' }); return
    }
    if (form.newPassword.length < 8) {
      setStatus({ type: 'error', text: 'New password must be at least 8 characters.' }); return
    }
    if (form.newPassword !== form.confirmPassword) {
      setStatus({ type: 'error', text: 'New passwords do not match.' }); return
    }
    setSaving(true)
    setStatus(null)
    try {
      await authService.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword })
      setStatus({ type: 'success', text: 'Password changed successfully!' })
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Failed to change password.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Change Password */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-5">
          <Lock size={15} className="text-[#0866D9]" />
          <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300">Change Password</h3>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <PasswordInput label="Current Password" name="currentPassword" value={form.currentPassword}
            onChange={handle} showToggle show={show.current} onToggle={() => setShow((s) => ({ ...s, current: !s.current }))}
            placeholder="Enter current password" />
          <PasswordInput label="New Password" name="newPassword" value={form.newPassword}
            onChange={handle} showToggle show={show.next} onToggle={() => setShow((s) => ({ ...s, next: !s.next }))}
            placeholder="Minimum 8 characters" />
          <PasswordInput label="Confirm New Password" name="confirmPassword" value={form.confirmPassword}
            onChange={handle} showToggle show={show.confirm} onToggle={() => setShow((s) => ({ ...s, confirm: !s.confirm }))}
            placeholder="Repeat new password" />

          {status && (
            <div className={`text-sm px-4 py-2.5 rounded-xl border ${status.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800'}`}>
              {status.text}
            </div>
          )}

          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#0866D9] text-white text-sm font-semibold rounded-xl hover:bg-[#0752b0] disabled:opacity-60 cursor-pointer">
            <Lock size={13} /> {saving ? 'Changing…' : 'Change Password'}
          </button>
        </form>
      </div>

      {/* Danger Zone */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-red-100 dark:border-red-900/40 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <LogOut size={15} className="text-red-500" />
          <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300">Session</h3>
        </div>
        <p className="text-sm text-gray-500 dark:text-slate-400 mb-4">
          Signing out will clear your session. You&apos;ll need to log in again to continue.
        </p>
        <button onClick={onLogout}
          className="flex items-center gap-2 px-5 py-2.5 bg-red-500 text-white text-sm font-semibold rounded-xl hover:bg-red-600 cursor-pointer">
          <LogOut size={15} /> Sign Out
        </button>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════
// MAIN Profile page
// ══════════════════════════════════════════════════════════════════════════
function Profile() {
  const { user, logout, refreshUser } = useAuth()
  const navigate = useNavigate()

  const [tab,       setTab]       = useState('overview')
  const [analytics, setAnalytics] = useState(null)
  const [certs,     setCerts]     = useState([])
  const [goal,      setGoal]      = useState(null)
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      progressService.getAnalytics(),
      certificateService.list(),
      progressService.getGoal(),
    ])
      .then(([ana, c, g]) => { setAnalytics(ana); setCerts(c); setGoal(g) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleLogout = async () => { await logout(); navigate('/login', { replace: true }) }

  const handleUpdateProfile = async (formData) => {
    await authService.updateProfile(formData)
    await refreshUser()
  }

  const handleUpdateGoal = async (payload) => {
    await progressService.updateGoal(payload)
    const updated = await progressService.getGoal()
    setGoal(updated)
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa] dark:bg-slate-900">
      <TopNav onLogout={handleLogout} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Hero */}
        <ProfileHero user={user} />

        {/* Tabs */}
        <TabNav active={tab} onChange={setTab} />

        {/* Content */}
        {tab === 'overview' && (
          <OverviewTab analytics={analytics} certCount={certs.length} goal={goal} loading={loading} />
        )}
        {tab === 'personal' && (
          <PersonalTab user={user} onSave={handleUpdateProfile} />
        )}
        {tab === 'prefs' && (
          <PreferencesTab user={user} goal={goal} onSaveProfile={handleUpdateProfile} onSaveGoal={handleUpdateGoal} />
        )}
        {tab === 'settings' && (
          <SettingsTab onLogout={handleLogout} />
        )}
      </main>
    </div>
  )
}

export default Profile
