import { Loader2 } from 'lucide-react'

function AuthButton({ children, loading = false, className = '', ...props }) {
  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className={`w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl
        font-semibold text-white text-sm tracking-wide transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-[#0866D9]/30 focus:ring-offset-1
        shadow-md active:scale-[0.98]
        ${
          loading || props.disabled
            ? 'bg-[#0866D9]/60 cursor-not-allowed shadow-none'
            : 'bg-[#0866D9] hover:bg-[#0750b8] hover:shadow-lg cursor-pointer'
        }
        ${className}`}
    >
      {loading && <Loader2 size={17} className="animate-spin" />}
      {children}
    </button>
  )
}

export default AuthButton
