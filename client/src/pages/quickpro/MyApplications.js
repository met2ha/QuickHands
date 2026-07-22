import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Navbar from '../../components/layout/Navbar'
import Loader from '../../components/common/Loader'
import StatusBadge from '../../components/common/StatusBadge'
import { applicationAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { FileText } from 'lucide-react'

const MyApplications = () => {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    applicationAPI.getMyApplications()
      .then(res => setApplications(res.data.data.applications))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'all' ? applications : applications.filter(a => a.status === filter)

  const handleWithdraw = async (id) => {
    try {
      await applicationAPI.withdraw(id)
      toast.success('Application withdrawn')
      setApplications(prev => prev.map(a => a._id === id ? { ...a, status: 'withdrawn' } : a))
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to withdraw')
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-black text-dark tracking-tight">My Applications</h1>
          <p className="text-muted mt-1">{applications.length} applications total</p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="flex gap-2 overflow-x-auto pb-2 mb-6"
        >
          {['all', 'pending', 'accepted', 'rejected', 'withdrawn'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                filter === f
                  ? 'bg-primary-500 text-white shadow-md shadow-primary-200'
                  : 'bg-white text-muted border border-gray-200 hover:border-primary-300'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </motion.div>

        {loading ? <Loader /> : filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <FileText size={36} className="text-gray-400" />
            </div>
            <p className="font-semibold text-dark">No applications found</p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {filtered.map((app, i) => (
              <motion.div
                key={app._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="card"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-2xl">
                      {app.taskId?.category?.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-dark">{app.taskId?.title}</h3>
                      <p className="text-sm text-muted">
                        {app.taskId?.category?.name} · Budget ₹{app.taskId?.budget}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={app.status} />
                </div>

                <div className="ml-15 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted">Your price:</span>
                    <span className="font-bold text-primary-500">₹{app.proposedPrice}</span>
                  </div>

                  {app.coverNote && (
                    <p className="text-sm text-muted bg-gray-50 rounded-xl p-3 italic">
                      "{app.coverNote}"
                    </p>
                  )}

                  {app.status === 'accepted' && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-700 flex items-center gap-2"
                    >
                      <span className="text-xl">🎉</span>
                      <div>
                        <p className="font-semibold">Congratulations!</p>
                        <p className="text-green-600">You got this task. Contact the owner to proceed.</p>
                      </div>
                    </motion.div>
                  )}

                  {app.status === 'rejected' && (
                    <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-sm text-red-500">
                      This application was not selected. Keep applying!
                    </div>
                  )}

                  {app.status === 'pending' && (
                    <button
                      onClick={() => handleWithdraw(app._id)}
                      className="text-sm text-red-400 hover:text-red-600 font-medium transition-colors"
                    >
                      Withdraw application
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyApplications