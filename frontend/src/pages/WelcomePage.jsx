import { ArrowRight, BookOpen, Target, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../components/Button'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'

const features = [
  {
    icon: <BookOpen size={22} className="text-indigo-600 dark:text-indigo-400" />,
    title: 'Structured Learning',
    desc: 'Discover educational YouTube videos organized into focused playlists.',
  },
  {
    icon: <Target size={22} className="text-indigo-600 dark:text-indigo-400" />,
    title: 'Track Your Progress',
    desc: 'Mark lessons complete, take notes and monitor your daily learning streak.',
  },
  {
    icon: <Trophy size={22} className="text-indigo-600 dark:text-indigo-400" />,
    title: 'Earn Certificates',
    desc: 'Complete courses and receive certificates that recognize your effort.',
  },
]

function WelcomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-white dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex flex-col">

      {/* ── Navbar ── */}
      <header className="w-full px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <Logo size="md" />
        <nav className="hidden sm:flex items-center gap-3">
          <ThemeToggle />
          <Link to="/login"><Button variant="ghost" size="sm">Log In</Button></Link>
          <Link to="/register"><Button variant="primary" size="sm">Sign Up</Button></Link>
        </nav>
        <div className="flex sm:hidden items-center gap-2">
          <ThemeToggle />
          <Link to="/login"><Button variant="ghost" size="sm">Log In</Button></Link>
        </div>
      </header>

      {/* ── Hero section ── */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16 max-w-4xl mx-auto w-full">

        {/* Badge */}
        <span className="inline-flex items-center gap-2 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
          <BookOpen size={14} />
          Free Educational Platform
        </span>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-slate-100 leading-tight tracking-tight mb-4">
          Learn with{' '}
          <span className="text-indigo-600 dark:text-indigo-400">Purpose.</span>
          <br />
          Grow with{' '}
          <span className="text-indigo-600 dark:text-indigo-400">Discipline.</span>
        </h1>

        {/* Tagline */}
        <p className="text-lg sm:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mb-10 leading-relaxed">
          YT-Gurukul turns free YouTube content into a structured, distraction-free
          learning experience — with playlists, progress tracking, notes and certificates.
        </p>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <Link to="/register">
            <Button variant="primary" size="lg">
              Start Learning
              <ArrowRight size={20} />
            </Button>
          </Link>
          <Button variant="secondary" size="lg">
            Explore Courses
          </Button>
        </div>

        {/* Social proof strip */}
        <p className="mt-8 text-sm text-slate-400 dark:text-slate-500">
          Completely free · No ads · Distraction-reduced
        </p>
      </main>

      {/* ── Feature cards ── */}
      <section className="py-16 px-6 bg-white dark:bg-slate-800">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-100 text-center mb-10">
            Everything you need to learn effectively
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-slate-50 dark:bg-slate-700 border border-slate-100 dark:border-slate-600 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="bg-indigo-50 dark:bg-indigo-900/30 w-10 h-10 rounded-xl flex items-center justify-center mb-4">
                  {f.icon}
                </div>
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-6 text-center text-sm text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-slate-700">
        © {new Date().getFullYear()} YT-Gurukul · Built for learners, by learners.
      </footer>
    </div>
  )
}

export default WelcomePage
