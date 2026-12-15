function Button({ children, variant = 'primary', size = 'md', onClick, className = '', ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 cursor-pointer'

  const variants = {
    primary:   'bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500 shadow-md hover:shadow-lg dark:bg-indigo-500 dark:hover:bg-indigo-600',
    secondary: 'bg-white text-indigo-600 border-2 border-indigo-600 hover:bg-indigo-50 focus:ring-indigo-400 dark:bg-slate-800 dark:text-indigo-400 dark:border-indigo-500 dark:hover:bg-slate-700',
    ghost:     'text-indigo-600 hover:bg-indigo-50 focus:ring-indigo-300 dark:text-indigo-400 dark:hover:bg-slate-700',
  }

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  }

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button
