import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../components/layout/Navbar'
import Loader from '../../components/common/Loader'
import StatusBadge from '../../components/common/StatusBadge'
import { applicationAPI } from '../../services/api'
import { Search, FileText, TrendingUp, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import useAuth from '../../hooks/useAuth'

const Dashboard = () => {
  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    applicationAPI.getMyApplications()
      .then(res => setApplications(res.data.data.applications))
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false))
  }, [])

  const stats = [
    { label: 'Applied', value: applications.length, color: 'bg-gray-50', text: 'text-dark', icon: FileText },
    { label: 'Pending', value: applications.filter(a => a.status === 'pending').length, color: 'bg-yellow-50', text: 'text-yellow-600', icon: TrendingUp },
    { label: 'Accepted', value: applications.filter(a => a.status === 'accepted').length, color: 'bg-green-50', text: 'text-green-600', icon: CheckCircle },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl font-black text-dark tracking-tight">
              Hey, {user?.name?.split(' ')[0]} 👷
            </h1>
            <p className="text-muted mt-1">Find tasks and grow your business</p>
          </div>
          <Link to="/quickpro/browse" className="btn-primary flex items-center gap-2 text-sm">
            <Search size={18} /> Browse Tasks
          </Link>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`${stat.color} rounded-2xl p-5`}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-muted">{stat.label}</p>
                <stat.icon size={18} className={stat.text} />
              </div>
              <p className={`text-4xl font-black ${stat.text}`}>{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Recent Applications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title">Recent Applications</h2>
            <Link to="/quickpro/applications" className="text-sm text-primary-500 font-semibold hover:underline">
              View all →
            </Link>
          </div>

          {loading ? <Loader /> : applications.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
                <Search size={36} className="text-gray-400" />
              </div>
              <p className="font-semibold text-dark">No applications yet</p>
              <p className="text-sm text-muted mt-1 mb-6">Browse available tasks and start applying</p>
              <Link to="/quickpro/browse" className="btn-primary inline-flex items-center gap-2">
                <Search size={16} /> Browse Tasks
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {applications.slice(0, 5).map((app, i) => (
                <motion.div
                  key={app._id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + i * 0.06 }}
                  className="flex items-center justify-between p-4 rounded-xl border-2 border-transparent hover:border-primary-100 hover:bg-primary-50/50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-xl">
                      {app.taskId?.category?.icon}
                    </div>
                    <div>
                      <p className="font-semibold text-dark">{app.taskId?.title}</p>
                      <p className="text-sm text-muted">
                        Proposed ₹{app.proposedPrice}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={app.status} />
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default Dashboard