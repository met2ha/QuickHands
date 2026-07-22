import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../components/layout/Navbar'
import Loader from '../../components/common/Loader'
import StatusBadge from '../../components/common/StatusBadge'
import { taskAPI, applicationAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { ArrowLeft, MapPin, Calendar, Clock, IndianRupee, User } from 'lucide-react'

const QuickProTaskDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(false)
  const [form, setForm] = useState({ proposedPrice: '', coverNote: '' })

  useEffect(() => {
    taskAPI.getById(id)
      .then(res => setTask(res.data.data.task))
      .catch(() => toast.error('Failed to load task'))
      .finally(() => setLoading(false))
  }, [id])

  const handleApply = async (e) => {
    e.preventDefault()
    setApplying(true)
    try {
      await applicationAPI.apply({
        taskId: id,
        proposedPrice: Number(form.proposedPrice),
        coverNote: form.coverNote
      })
      toast.success('Application submitted!')
      setApplied(true)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to apply')
    } finally {
      setApplying(false)
    }
  }

  if (loading) return <div className="min-h-screen bg-background"><Navbar /><Loader /></div>

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-muted hover:text-dark mb-6 transition-colors font-medium"
        >
          <ArrowLeft size={18} /> Back to tasks
        </motion.button>

        {/* Task Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mb-5"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center text-3xl">
                {task.category?.icon}
              </div>
              <div>
                <h1 className="text-xl font-black text-dark">{task.title}</h1>
                <p className="text-sm text-muted">{task.category?.name}</p>
              </div>
            </div>
            <StatusBadge status={task.status} />
          </div>

          <p className="text-muted leading-relaxed mb-6">{task.description}</p>

          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: MapPin, text: task.address },
              { icon: Calendar, text: new Date(task.scheduledDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) },
              { icon: Clock, text: `${task.scheduledTime} · ${task.estimatedDuration} hours` },
              { icon: IndianRupee, text: `₹${task.budget} ${task.negotiationAllowed ? '(Negotiable)' : ''}` },
            ].map(({ icon: Icon, text }, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-muted bg-gray-50 rounded-xl px-3 py-2.5">
                <Icon size={15} className="text-primary-500 flex-shrink-0" />
                <span className="truncate">{text}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2">
            <div className="w-7 h-7 bg-primary-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-xs font-bold">{task.taskOwnerId?.name?.[0]}</span>
            </div>
            <span className="text-sm text-muted">Posted by <span className="font-semibold text-dark">{task.taskOwnerId?.name}</span></span>
          </div>
        </motion.div>

        {/* Apply Form */}
        {task.status === 'open' && !applied && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="card"
          >
            <h2 className="font-black text-dark text-lg mb-5">Apply for this Task</h2>
            <form onSubmit={handleApply} className="space-y-4">
              <div>
                <label className="label">Your Proposed Price (₹)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted font-semibold">₹</span>
                  <input
                    type="number"
                    value={form.proposedPrice}
                    onChange={e => setForm({ ...form, proposedPrice: e.target.value })}
                    placeholder={`Owner's budget: ₹${task.budget}`}
                    className="input-field pl-8"
                    required min="0"
                  />
                </div>
              </div>
              <div>
                <label className="label">Cover Note <span className="text-muted font-normal">(optional)</span></label>
                <textarea
                  value={form.coverNote}
                  onChange={e => setForm({ ...form, coverNote: e.target.value })}
                  placeholder="Tell the owner about your experience and why you're the best fit..."
                  rows={3} className="input-field resize-none"
                />
              </div>
              <motion.button
                type="submit"
                disabled={applying}
                whileTap={{ scale: 0.97 }}
                className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2"
              >
                {applying ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : '🙋 Submit Application'}
              </motion.button>
            </form>
          </motion.div>
        )}

        {applied && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card bg-green-50 border-green-200 text-center py-10"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.1 }}
              className="text-5xl mb-4"
            >🎉</motion.div>
            <p className="font-black text-green-700 text-xl">Application Submitted!</p>
            <p className="text-sm text-green-600 mt-2">The task owner will review and contact you</p>
          </motion.div>
        )}

        {task.status !== 'open' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="card text-center py-8"
          >
            <p className="text-muted font-medium">This task is no longer accepting applications</p>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default QuickProTaskDetail