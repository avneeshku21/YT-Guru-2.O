import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { CheckCircle2, XCircle, Award, ExternalLink } from 'lucide-react'
import { certificateService } from '../../services/progressService'
import Logo from '../../components/Logo'

function VerifyCertificate() {
  const { certId } = useParams()
  const [result,  setResult]  = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!certId) { setLoading(false); return }
    certificateService
      .verify(certId)
      .then(setResult)
      .catch((err) => setResult(err.response?.data || { valid: false, message: 'Could not verify.' }))
      .finally(() => setLoading(false))
  }, [certId])

  return (
    <div className="min-h-screen bg-[#f5f7fa] flex flex-col">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/"><Logo size="sm" /></Link>
          <Link to="/login" className="text-sm text-[#0866D9] hover:underline">Sign in</Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">
          {loading ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
              <div className="w-10 h-10 border-4 border-[#0866D9] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-500 text-sm">Verifying certificate…</p>
            </div>
          ) : result?.valid ? (
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              {/* Header band */}
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-6 text-white text-center">
                <CheckCircle2 size={40} className="mx-auto mb-2" />
                <p className="font-bold text-lg">Certificate Verified</p>
                <p className="text-sm text-white/80">This is an authentic YT-Gurukul certificate</p>
              </div>

              {/* Details */}
              <div className="p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Award size={18} className="text-yellow-500 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-400">Awarded to</p>
                    <p className="font-bold text-gray-900 text-lg">{result.certificate.studentName}</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                  <div>
                    <p className="text-xs text-gray-400">Topic</p>
                    <p className="font-semibold text-gray-800">{result.certificate.topicName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Category</p>
                    <p className="text-sm text-gray-700">{result.certificate.categoryName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Videos Completed</p>
                    <p className="text-sm text-gray-700">{result.certificate.videosWatched}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Issue Date</p>
                    <p className="text-sm text-gray-700">
                      {new Date(result.certificate.issuedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <p className="text-xs text-gray-400">Certificate ID</p>
                  <p className="font-mono text-sm tracking-widest text-gray-700">{result.certificate.certId}</p>
                </div>

                <Link to="/" className="flex items-center justify-center gap-1.5 text-xs text-[#0866D9] hover:underline">
                  <ExternalLink size={12} /> Visit YT-Gurukul
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
              <XCircle size={48} className="text-red-400 mx-auto mb-3" />
              <p className="font-semibold text-gray-800 text-lg mb-1">Certificate Not Found</p>
              <p className="text-sm text-gray-500 mb-4">
                {result?.message || 'This certificate ID is invalid or has been revoked.'}
              </p>
              <p className="text-xs text-gray-400 font-mono bg-gray-50 rounded-lg px-3 py-2 inline-block">{certId}</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default VerifyCertificate
