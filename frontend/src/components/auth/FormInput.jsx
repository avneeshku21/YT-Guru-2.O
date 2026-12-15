function FormInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required,
  placeholder,
  autoComplete,
  disabled,
  className = '',
}) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={name} className="text-sm font-medium text-gray-700 dark:text-slate-300">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        disabled={disabled}
        className={`w-full px-4 py-2.5 rounded-xl border text-sm text-gray-900 bg-white placeholder-gray-400
          dark:bg-slate-700 dark:text-slate-100 dark:placeholder-slate-500
          outline-none transition-all duration-150
          disabled:bg-gray-50 disabled:text-gray-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-500
          ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-red-500'
              : 'border-gray-300 dark:border-slate-600 focus:border-[#0866D9] focus:ring-2 focus:ring-[#0866D9]/10'
          }`}
      />
      {error && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
    </div>
  )
}

export default FormInput
