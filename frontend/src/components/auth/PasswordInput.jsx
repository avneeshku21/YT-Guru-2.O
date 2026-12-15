import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

function PasswordInput({
  label,
  name,
  value,
  onChange,
  error,
  required,
  placeholder,
  autoComplete,
  className = '',
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={name} className="text-sm font-medium text-gray-700 dark:text-slate-300">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          id={name}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`w-full px-4 py-2.5 pr-11 rounded-xl border text-sm text-gray-900 bg-white placeholder-gray-400
            dark:bg-slate-700 dark:text-slate-100 dark:placeholder-slate-500
            outline-none transition-all duration-150
            ${
              error
                ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-red-500'
                : 'border-gray-300 dark:border-slate-600 focus:border-[#0866D9] focus:ring-2 focus:ring-[#0866D9]/10'
            }`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors"
          tabIndex={-1}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {error && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
    </div>
  )
}

export default PasswordInput
