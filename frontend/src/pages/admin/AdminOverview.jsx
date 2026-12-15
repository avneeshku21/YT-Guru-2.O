import { useState, useEffect } from 'react'
import { Users, FolderOpen, ShieldCheck, Award, Radio, AlertCircle } from 'lucide-react'
import AdminLayout from '../../components/admin/AdminLayout'
import StatsCard   from '../../components/admin/StatsCard'
import { adminService } from '../../services/adminService'

function AdminOverview() {
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    adminService.getStats()
      .then(setStats)
      .catch(() => setError('Failed to load stats.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <AdminLayout title="Dashboard Overview">
      <div className="max-w-5xl mx-auto space-y-6">

        {error && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-sm">
            <AlertCircle size={15} /> {error}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard icon={Users}       label="Total Students"    value={stats?.totalStudents}    color="blue"   loading={loading} />
          <StatsCard icon={Users}       label="Active Students"   value={stats?.activeStudents}   color="green"  loading={loading} sub={`${stats?.suspendedStudents || 0} suspended`} />
          <StatsCard icon={FolderOpen}  label="Categories"        value={stats?.totalCategories}  color="purple" loading={loading} sub={`${stats?.activeCategories || 0} active`} />
          <StatsCard icon={Award}       label="Certificates"      value={stats?.totalCertificates} color="yellow" loading={loading} />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard icon={ShieldCheck} label="Approved Videos"   value={stats?.approvedVideos}   color="green"  loading={loading} />
          <StatsCard icon={AlertCircle} label="Pending Review"    value={stats?.pendingVideos}    color="orange" loading={loading} />
          <StatsCard icon={Radio}       label="Total Channels"    value={stats?.totalChannels}    color="blue"   loading={loading} sub={`${stats?.approvedChannels || 0} approved`} />
          <StatsCard icon={ShieldCheck} label="Rejected Videos"   value={stats?.rejectedVideos}   color="red"    loading={loading} />
        </div>

        {!loading && stats?.recentSignups?.length > 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-4">Recent Signups</h2>
            <div className="divide-y divide-gray-50 dark:divide-slate-700/50">
              {stats.recentSignups.map((u) => (
                <div key={u._id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-slate-200">{u.firstName} {u.lastName}</p>
                    <p className="text-xs text-gray-400 dark:text-slate-500">{u.email}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${u.isSuspended ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400' : 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400'}`}>
                      {u.isSuspended ? 'Suspended' : 'Active'}
                    </span>
                    <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
                      {new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}

export default AdminOverview
