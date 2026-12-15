import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, FolderOpen, ShieldCheck, LogOut, Menu, X, GraduationCap, ShieldAlert } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import Logo from '../Logo'
import ThemeToggle from '../ThemeToggle'

const NAV = [
  { to: '/admin',             icon: LayoutDashboard, label: 'Overview'    },
  { to: '/admin/users',       icon: Users,           label: 'Users'       },
  { to: '/admin/categories',  icon: FolderOpen,      label: 'Categories'  },
  { to: '/admin/moderation',  icon: ShieldCheck,     label: 'Moderation'  },
]

function AdminSidebar({ mobileOpen, onClose }) {
  const { logout, user, switchRole, isViewingAsStudent } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const handleSwitchToStudent = () => {
    switchRole('student')
    onClose?.()
    navigate('/dashboard')
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
        <Logo size="sm" />
        {mobileOpen !== undefined && (
          <button onClick={onClose} className="text-white/60 hover:text-white lg:hidden cursor-pointer">
            <X size={20} />
          </button>
        )}
      </div>

      {/* Role Switcher */}
      <div className="px-3 pt-4 pb-2">
        <p className="text-[10px] uppercase tracking-widest text-white/30 font-semibold px-1 mb-2">View As</p>
        <div className="flex rounded-xl overflow-hidden border border-white/10 bg-white/5">
          <button
            onClick={() => { switchRole('admin'); navigate('/admin') }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold transition-all cursor-pointer
              ${!isViewingAsStudent
                ? 'bg-white text-[#14213D]'
                : 'text-white/50 hover:text-white/80'
              }`}
          >
            <ShieldAlert size={13} />
            Admin
          </button>
          <button
            onClick={handleSwitchToStudent}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold transition-all cursor-pointer
              ${isViewingAsStudent
                ? 'bg-white text-[#14213D]'
                : 'text-white/50 hover:text-white/80'
              }`}
          >
            <GraduationCap size={13} />
            Student
          </button>
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/admin'}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
              ${isActive
                ? 'bg-white/15 text-white'
                : 'text-white/60 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Profile + logout */}
      <div className="px-4 py-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold text-white">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-white/50">Administrator</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 text-sm transition-all cursor-pointer"
        >
          <LogOut size={15} />
          Logout
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-56 bg-[#14213D] dark:bg-slate-900 min-h-screen shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={onClose} />
          <aside className="relative flex flex-col w-56 bg-[#14213D] dark:bg-slate-900 h-full z-50">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  )
}

export function AdminTopBar({ title, onMenuClick }) {
  return (
    <div className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 h-14 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 lg:hidden cursor-pointer">
          <Menu size={20} />
        </button>
        <h1 className="text-base font-semibold text-gray-800 dark:text-slate-100">{title}</h1>
      </div>
      <ThemeToggle />
    </div>
  )
}

export default AdminSidebar
