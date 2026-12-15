import { Sun, Moon } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

function ThemeToggle({ className = '' }) {
  const { dark, toggle } = useTheme()
  return (
    <button
      onClick={toggle}
      className={`p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100
        dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700
        transition-colors cursor-pointer ${className}`}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {dark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  )
}

export default ThemeToggle
