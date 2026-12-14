import { useNavigate } from 'react-router-dom'
import { ShieldAlert, GraduationCap, ArrowLeftRight } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

/**
 * RoleSwitcherBanner – floating bar visible only when an admin is previewing
 * the student experience. Renders at the bottom of the screen and lets them
 * jump straight back to the admin panel.
 */
function RoleSwitcherBanner() {
  const { isViewingAsStudent, switchRole, user } = useAuth()
  const navigate = useNavigate()

  if (!isViewingAsStudent) return null

  const handleBackToAdmin = () => {
    switchRole('admin')
    navigate('/admin')
  }

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-[#14213D] text-white px-4 py-2.5 rounded-2xl shadow-2xl border border-white/10 text-sm">
      {/* Left: current mode indicator */}
      <div className="flex items-center gap-2 text-yellow-300 font-medium">
        <GraduationCap size={16} />
        <span>Previewing as Student</span>
      </div>

      <div className="w-px h-4 bg-white/20" />

      {/* Right: switch back button */}
      <button
        onClick={handleBackToAdmin}
        className="flex items-center gap-1.5 bg-white text-[#14213D] font-semibold text-xs px-3 py-1.5 rounded-xl hover:bg-yellow-50 transition-colors cursor-pointer"
      >
        <ShieldAlert size={13} />
        Back to Admin
        <ArrowLeftRight size={12} />
      </button>
    </div>
  )
}

export default RoleSwitcherBanner
