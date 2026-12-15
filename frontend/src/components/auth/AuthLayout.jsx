import { useState } from 'react'
import ThemeToggle from '../ThemeToggle'

/* -------------------------------------------------------------------------- */
/*  Fallback SVG illustration – shown when auth-illustration.png is missing   */
/* -------------------------------------------------------------------------- */
function LearningIllustrationSVG() {
  return (
    <svg
      viewBox="0 0 400 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-xs lg:max-w-sm drop-shadow-sm"
      aria-label="Student learning illustration"
    >
      <circle cx="200" cy="190" r="145" fill="white" opacity="0.35" />
      <rect x="55" y="232" width="290" height="14" rx="7" fill="#CBD5E1" />
      <rect x="90" y="246" width="11" height="55" rx="5.5" fill="#CBD5E1" />
      <rect x="299" y="246" width="11" height="55" rx="5.5" fill="#CBD5E1" />
      <rect x="82" y="234" width="236" height="8" rx="4" fill="#1E293B" />
      <rect x="108" y="148" width="184" height="90" rx="10" fill="#1E293B" />
      <rect x="116" y="156" width="168" height="74" rx="6" fill="#0F172A" />
      <rect x="118" y="158" width="164" height="70" rx="5" fill="#132240" />
      <rect x="128" y="170" width="88" height="4" rx="2" fill="#38BDF8" opacity="0.85" />
      <rect x="128" y="180" width="66" height="4" rx="2" fill="#818CF8" opacity="0.65" />
      <rect x="128" y="190" width="104" height="4" rx="2" fill="#38BDF8" opacity="0.6" />
      <rect x="128" y="200" width="52" height="4" rx="2" fill="#34D399" opacity="0.65" />
      <rect x="128" y="210" width="78" height="4" rx="2" fill="#818CF8" opacity="0.5" />
      <rect x="134" y="220" width="2" height="6" rx="1" fill="#38BDF8" opacity="0.9" />
      <ellipse cx="200" cy="200" rx="22" ry="28" fill="#0866D9" />
      <circle cx="200" cy="130" r="27" fill="#FBBF80" />
      <path d="M173 120 Q176 94 200 91 Q224 94 227 120 Q218 103 200 101 Q182 103 173 120Z" fill="#78350F" />
      <circle cx="192" cy="128" r="2.5" fill="#92400E" />
      <circle cx="208" cy="128" r="2.5" fill="#92400E" />
      <path d="M194 138 Q200 144 206 138" stroke="#92400E" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M178 182 Q155 198 148 224" stroke="#0866D9" strokeWidth="13" strokeLinecap="round" />
      <path d="M222 182 Q245 198 252 224" stroke="#0866D9" strokeWidth="13" strokeLinecap="round" />
      <ellipse cx="148" cy="226" rx="8" ry="5.5" fill="#FBBF80" />
      <ellipse cx="252" cy="226" rx="8" ry="5.5" fill="#FBBF80" />
      <g transform="translate(316,55) rotate(-12)">
        <rect x="-19" y="-3" width="38" height="6" rx="2" fill="#14213D" />
        <polygon points="0,-17 -21,-3 21,-3" fill="#14213D" />
        <line x1="19" y1="0" x2="26" y2="17" stroke="#0866D9" strokeWidth="2.5" />
        <circle cx="26" cy="20" r="4" fill="#0866D9" />
      </g>
      <g transform="translate(44,158) rotate(8)">
        <rect x="0" y="0" width="40" height="52" rx="5" fill="#0866D9" />
        <rect x="3" y="3" width="34" height="46" rx="4" fill="#EAF3FF" />
        <line x1="20" y1="0" x2="20" y2="52" stroke="#0866D9" strokeWidth="2" />
      </g>
      <g transform="translate(318,170)">
        <circle cx="0" cy="0" r="17" fill="#FEF3C7" />
        <path d="M0,-12 Q11,-7 11,4 Q11,12 0,12 Q-11,12 -11,4 Q-11,-7 0,-12Z" fill="#FDE68A" />
        <rect x="-5" y="12" width="10" height="4" rx="1" fill="#D97706" />
        <line x1="0" y1="-20" x2="0" y2="-25" stroke="#FCD34D" strokeWidth="2" strokeLinecap="round" />
        <line x1="17" y1="-10" x2="22" y2="-13" stroke="#FCD34D" strokeWidth="2" strokeLinecap="round" />
        <line x1="-17" y1="-10" x2="-22" y2="-13" stroke="#FCD34D" strokeWidth="2" strokeLinecap="round" />
      </g>
      <circle cx="358" cy="230" r="4.5" fill="#0866D9" opacity="0.25" />
      <circle cx="58" cy="265" r="3" fill="#14213D" opacity="0.25" />
      <circle cx="22" cy="135" r="4" fill="#FCD34D" opacity="0.5" />
    </svg>
  )
}

function AuthIllustration() {
  const [imgError, setImgError] = useState(false)
  if (imgError) return <LearningIllustrationSVG />
  return (
    <img
      src="/auth-illustration.png"
      alt="Student learning"
      onError={() => setImgError(true)}
      className="w-full max-w-xs lg:max-w-sm object-contain drop-shadow-md"
    />
  )
}

/* -------------------------------------------------------------------------- */
/*  AuthLayout – two-column shell used by both Login and Register             */
/* -------------------------------------------------------------------------- */
function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4 py-8">
      {/* Theme toggle – fixed top-right */}
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-5xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col lg:flex-row">

        {/* ── Left – Form panel ── */}
        <div className="w-full lg:w-[56%] flex flex-col">
          <div className="flex-1 px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
            {children}
          </div>
        </div>

        {/* ── Right – Illustration panel (hidden on mobile) ── */}
        <div className="hidden lg:flex lg:w-[44%] bg-[#EAF3FF] dark:bg-slate-700 flex-col items-center justify-center p-10 relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-[#0866D9]/8 dark:bg-[#0866D9]/15 pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-44 h-44 rounded-full bg-[#0866D9]/8 dark:bg-[#0866D9]/15 pointer-events-none" />
          <div className="absolute top-24 left-6 w-5 h-5 rounded-full bg-[#0866D9]/20 pointer-events-none" />
          <div className="absolute bottom-28 right-8 w-3.5 h-3.5 rounded-full bg-[#14213D]/20 dark:bg-white/10 pointer-events-none" />

          <AuthIllustration />

          <div className="mt-8 text-center relative z-10">
            <p className="text-[#14213D] dark:text-slate-100 font-bold text-lg tracking-tight">YT-Gurukul</p>
            <p className="text-[#0866D9] dark:text-blue-400 text-sm font-medium mt-1">
              Learn with Purpose. Grow with Discipline.
            </p>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0866D9] to-[#14213D]" />
        </div>

      </div>
    </div>
  )
}

export default AuthLayout
