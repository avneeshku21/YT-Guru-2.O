import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Award, Download, Share2, CheckCircle2, Lock, ArrowLeft } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { certificateService } from '../../services/progressService'
import Logo from '../../components/Logo'
import ThemeToggle from '../../components/ThemeToggle'

function TopNav({ onLogout }) {
  return (
    <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <Link to="/dashboard"><Logo size="sm" /></Link>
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

function downloadCertPDF(cert) {
  import('jspdf').then(({ default: jsPDF }) => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
    const W = 297, H = 210

    // Background
    doc.setFillColor(248, 250, 252)
    doc.rect(0, 0, W, H, 'F')

    // Border
    doc.setDrawColor(8, 102, 217)
    doc.setLineWidth(1.5)
    doc.rect(10, 10, W - 20, H - 20, 'S')
    doc.setLineWidth(0.3)
    doc.setDrawColor(180, 210, 255)
    doc.rect(14, 14, W - 28, H - 28, 'S')

    // Header
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(28)
    doc.setTextColor(20, 33, 61)
    doc.text('YT-Gurukul', W / 2, 42, { align: 'center' })

    doc.setFontSize(13)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100, 116, 139)
    doc.text('Certificate of Completion', W / 2, 54, { align: 'center' })

    // Divider
    doc.setDrawColor(8, 102, 217)
    doc.setLineWidth(0.5)
    doc.line(60, 60, W - 60, 60)

    // Body
    doc.setFontSize(11)
    doc.setTextColor(100, 116, 139)
    doc.text('This certifies that', W / 2, 76, { align: 'center' })

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(24)
    doc.setTextColor(20, 33, 61)
    doc.text(cert.studentName, W / 2, 92, { align: 'center' })

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    doc.setTextColor(100, 116, 139)
    doc.text('has successfully completed', W / 2, 104, { align: 'center' })

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.setTextColor(8, 102, 217)
    doc.text(cert.topicName, W / 2, 116, { align: 'center' })

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    doc.setTextColor(100, 116, 139)
    doc.text(`in ${cert.categoryName}`, W / 2, 126, { align: 'center' })

    // Footer
    doc.setFontSize(9)
    doc.setTextColor(148, 163, 184)
    doc.text(`Certificate ID: ${cert.certId}`, W / 2, 150, { align: 'center' })
    doc.text(`Issued: ${new Date(cert.issuedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}`, W / 2, 157, { align: 'center' })
    doc.text(`Verify at: ${window.location.origin}/verify/${cert.certId}`, W / 2, 164, { align: 'center' })

    doc.save(`YTGurukul-${cert.certId}.pdf`)
  })
}

function CertCard({ cert, onShare }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="w-10 h-10 rounded-xl bg-yellow-50 dark:bg-yellow-900/20 flex items-center justify-center shrink-0">
          <Award size={20} className="text-yellow-500" />
        </div>
        <span className="ml-auto text-xs bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
          <CheckCircle2 size={11} /> Verified
        </span>
      </div>
      <div>
        <p className="font-semibold text-gray-900 dark:text-slate-100">{cert.topicName}</p>
        <p className="text-sm text-gray-500 dark:text-slate-400">{cert.categoryName}</p>
      </div>
      <div className="text-xs text-gray-400 dark:text-slate-500 space-y-0.5">
        <p>Issued: {new Date(cert.issuedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
        <p className="font-mono tracking-wider">{cert.certId}</p>
      </div>
      <div className="flex gap-2 pt-1">
        <button onClick={() => downloadCertPDF(cert)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-[#0866D9] text-white text-xs font-medium rounded-xl hover:bg-[#0752b0] cursor-pointer">
          <Download size={13} /> Download PDF
        </button>
        <button onClick={() => onShare(cert.certId)}
          className="px-3 py-2 border border-gray-200 dark:border-slate-600 rounded-xl text-gray-500 dark:text-slate-400 hover:border-[#0866D9] hover:text-[#0866D9] cursor-pointer">
          <Share2 size={13} />
        </button>
      </div>
    </div>
  )
}

function EligibleCard({ item, onGenerate, generating }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-[#0866D9]/30 dark:border-blue-500/30 p-5 flex flex-col gap-3">
      <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
        <Award size={20} className="text-[#0866D9]" />
      </div>
      <div>
        <p className="font-semibold text-gray-900 dark:text-slate-100">{item.topicName}</p>
        <p className="text-sm text-gray-500 dark:text-slate-400">{item.categoryName}</p>
        <p className="text-xs text-green-600 dark:text-green-400 mt-1 font-medium">✓ Watched {item.videosWatched} videos — eligible!</p>
      </div>
      <button
        onClick={() => onGenerate(item.categorySlug, item.topicSlug)}
        disabled={generating}
        className="w-full py-2 bg-[#0866D9] text-white text-xs font-medium rounded-xl hover:bg-[#0752b0] disabled:opacity-60 cursor-pointer"
      >
        {generating ? 'Generating…' : 'Generate Certificate'}
      </button>
    </div>
  )
}

function LockedCard({ threshold }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 flex flex-col items-center text-center gap-2 opacity-60">
      <Lock size={20} className="text-gray-400 dark:text-slate-500" />
      <p className="text-sm text-gray-500 dark:text-slate-400">Watch {threshold}+ videos in any topic to unlock</p>
    </div>
  )
}

function Certificates() {
  const { logout } = useAuth()
  const navigate   = useNavigate()
  const [certs,     setCerts]     = useState([])
  const [eligible,  setEligible]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [generating, setGenerating] = useState(null)
  const [copied,    setCopied]    = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const [c, e] = await Promise.all([certificateService.list(), certificateService.eligible()])
      setCerts(c)
      setEligible(e)
    } catch { /* silent */ }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleGenerate = async (categorySlug, topicSlug) => {
    setGenerating(`${categorySlug}:${topicSlug}`)
    try {
      await certificateService.generate(categorySlug, topicSlug)
      await load()
    } catch { /* silent */ }
    finally { setGenerating(null) }
  }

  const handleShare = (certId) => {
    const url = `${window.location.origin}/verify/${certId}`
    navigator.clipboard.writeText(url).then(() => {
      setCopied(certId)
      setTimeout(() => setCopied(null), 2000)
    })
  }

  const handleLogout = async () => { await logout(); navigate('/login', { replace: true }) }

  return (
    <div className="min-h-screen bg-[#f5f7fa] dark:bg-slate-900">
      <TopNav onLogout={handleLogout} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award size={18} className="text-yellow-500" />
            <h1 className="text-xl font-bold text-gray-800 dark:text-slate-100">My Certificates</h1>
          </div>
          <Link
            to="/analytics"
            className="flex items-center gap-1.5 text-sm font-medium text-gray-600 dark:text-slate-300 hover:text-[#0866D9] dark:hover:text-blue-400 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 hover:border-[#0866D9] dark:hover:border-blue-400 px-3 py-1.5 rounded-xl transition-colors"
          >
            <ArrowLeft size={14} />
            Analytics
          </Link>
        </div>

        {copied && (
          <div className="text-sm text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl px-4 py-2">
            ✓ Verification link copied to clipboard!
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3].map((i) => <div key={i} className="h-48 bg-gray-100 dark:bg-slate-700 rounded-2xl animate-pulse" />)}
          </div>
        ) : (
          <>
            {certs.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-widest mb-3">Earned ({certs.length})</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {certs.map((c) => <CertCard key={c.certId} cert={c} onShare={handleShare} />)}
                </div>
              </section>
            )}

            {eligible.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-widest mb-3">Ready to Claim ({eligible.length})</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {eligible.map((item) => (
                    <EligibleCard
                      key={`${item.categorySlug}:${item.topicSlug}`}
                      item={item}
                      generating={generating === `${item.categorySlug}:${item.topicSlug}`}
                      onGenerate={handleGenerate}
                    />
                  ))}
                </div>
              </section>
            )}

            {certs.length === 0 && eligible.length === 0 && (
              <div className="text-center py-16 space-y-3">
                <LockedCard threshold={5} />
                <p className="text-sm text-gray-400 dark:text-slate-500">Watch 5+ videos in any topic to unlock your first certificate.</p>
                <Link to="/explore" className="inline-block text-sm text-[#0866D9] dark:text-blue-400 hover:underline">Start learning →</Link>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default Certificates
