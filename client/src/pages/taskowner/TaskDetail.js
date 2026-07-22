import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../components/layout/Navbar'
import Loader from '../../components/common/Loader'
import StatusBadge from '../../components/common/StatusBadge'
import { taskAPI, applicationAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { ArrowLeft, MapPin, Calendar, Clock, IndianRupee, Phone, Star, CheckCircle } from 'lucide-react'
import ReviewModal from '../../components/common/ReviewModal'

const TaskDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [task, setTask] = useState(null)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [accepting, setAccepting] = useState(null)
  const [showReview, setShowReview] = useState(false)
  const [canReview, setCanReview] = useState(false)

  const fetchData = async () => {
    try {
      const [taskRes, appRes] = await Promise.all([
        taskAPI.getById(id),
        applicationAPI.getTaskApplications(id)
      ])
      setTask(taskRes.data.data.task)
      setApplications(appRes.data.data.applications)

      if (taskRes.data.data.task.status === 'completed') {
        const { reviewAPI } = await import('../../services/api')
        const reviewRes = await reviewAPI.canReview(id)
        setCanReview(reviewRes.data.data.canReview)
      }
    } catch {
      toast.error('Failed to load task')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [id])

  const handleAccept = async (appId) => {
    setAccepting(appId)
    try {
      await applicationAPI.accept(appId)
      toast.success('Worker accepted! Task assigned.')
      fetchData()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to accept')
    } finally {
      setAccepting(null)
    }
  }

  const handleReject = async (appId) => {
    try {
      await applicationAPI.reject(appId)
      toast.success('Application rejected')
      fetchData()
    } catch {
      toast.error('Failed to reject')
    }
  }

  const handleComplete = async () => {
    try {
      await taskAPI.updateStatus(id, 'completed')
      toast.success('Task marked as completed!')
      fetchData()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update')
    }
  }

  if (loading) return <div className="min-h-screen bg-background"><Navbar /><Loader /></div>

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-muted hover:text-dark mb-6 transition-colors font-medium"
        >
          <ArrowLeft size={18} /> Back to tasks
        </motion.button>

        <div className="grid md:grid-cols-3 gap-6">

          {/* Left */}
          <div className="md:col-span-2 space-y-5">

            {/* Task Info */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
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

              <p className="text-muted leading-relaxed mb-5">{task.description}</p>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: MapPin, text: task.address },
                  { icon: Calendar, text: new Date(task.scheduledDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) },
                  { icon: Clock, text: `${task.scheduledTime} · ${task.estimatedDuration}hr` },
                  { icon: IndianRupee, text: `₹${task.budget} ${task.negotiationAllowed ? '(Negotiable)' : ''}` },
                ].map(({ icon: Icon, text }, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-muted bg-gray-50 rounded-xl px-3 py-2.5">
                    <Icon size={15} className="text-primary-500 flex-shrink-0" />
                    <span className="truncate">{text}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Assigned Pro */}
            {task.assignedProId && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="card border-primary-200 bg-gradient-to-br from-primary-50 to-white"
              >
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle size={18} className="text-primary-500" />
                  <h2 className="font-bold text-dark">Assigned Worker</h2>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-primary-500 rounded-2xl flex items-center justify-center shadow-md shadow-primary-200">
                    <span className="text-white font-black text-xl">{task.assignedProId.name[0]}</span>
                  </div>
                  <div>
                    <p className="font-bold text-dark text-lg">{task.assignedProId.name}</p>
                    <p className="text-sm text-muted flex items-center gap-1.5 mt-0.5">
                      <Phone size={13} /> {task.assignedProId.phone}
                    </p>
                  </div>
                </div>
                {task.status === 'assigned' && (
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={handleComplete}
                    className="btn-primary w-full mt-5 flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={16} /> Mark as Completed
                  </motion.button>
                )}
                {canReview && (
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setShowReview(true)}
                    className="btn-secondary w-full mt-3 flex items-center justify-center gap-2"
                  >
                    ⭐ Rate {task.assignedProId?.name}
                  </motion.button>
                )}
              </motion.div>
            )}

            {/* Applications */}
            {task.status === 'open' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="card"
              >
                <h2 className="font-black text-dark text-lg mb-5">
                  Applications
                  <span className="ml-2 bg-primary-100 text-primary-600 text-sm px-2 py-0.5 rounded-full">
                    {applications.length}
                  </span>
                </h2>

                {applications.length === 0 ? (
                  <div className="text-center py-10">
                    <p className="text-4xl mb-3">⏳</p>
                    <p className="font-semibold text-dark">Waiting for applications</p>
                    <p className="text-sm text-muted mt-1">Workers will apply soon</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {applications.map((app, i) => (
                      <motion.div
                        key={app._id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.07 }}
                        className={`border-2 rounded-2xl p-5 transition-all ${app.status === 'accepted'
                          ? 'border-green-200 bg-green-50'
                          : app.status === 'rejected'
                            ? 'border-gray-100 bg-gray-50 opacity-60'
                            : 'border-gray-100 hover:border-primary-200'
                          }`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-primary-100 rounded-2xl flex items-center justify-center">
                              <span className="font-black text-primary-600 text-lg">{app.quickProId.name[0]}</span>
                            </div>
                            <div>
                              <p className="font-bold text-dark">{app.quickProId.name}</p>
                              <div className="flex items-center gap-3 text-xs text-muted mt-0.5">
                                <span className="flex items-center gap-1">
                                  <Star size={11} className="text-yellow-400 fill-yellow-400" />
                                  {app.quickProId.rating > 0 ? app.quickProId.rating : 'New'}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Phone size={11} /> {app.quickProId.phone}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-black text-primary-500 text-xl">₹{app.proposedPrice}</p>
                            <StatusBadge status={app.status} />
                          </div>
                        </div>

                        {app.quickProId.skills?.length > 0 && (
                          <div className="flex gap-1.5 flex-wrap mb-3">
                            {app.quickProId.skills.map(skill => (
                              <span key={skill} className="bg-primary-50 text-primary-600 text-xs px-2.5 py-1 rounded-full font-medium capitalize">
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}

                        {app.coverNote && (
                          <p className="text-sm text-muted bg-white rounded-xl p-3 mb-4 italic border border-gray-100">
                            "{app.coverNote}"
                          </p>
                        )}

                        {app.status === 'pending' && (
                          <div className="flex gap-3 mt-2">
                            <motion.button
                              whileTap={{ scale: 0.97 }}
                              onClick={() => handleAccept(app._id)}
                              disabled={accepting === app._id}
                              className="btn-primary flex-1 flex items-center justify-center gap-2"
                            >
                              {accepting === app._id ? (
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              ) : (
                                <><CheckCircle size={15} /> Accept</>
                              )}
                            </motion.button>
                            <motion.button
                              whileTap={{ scale: 0.97 }}
                              onClick={() => handleReject(app._id)}
                              className="btn-danger flex-1"
                            >
                              Reject
                            </motion.button>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </div>

          {/* Right sidebar */}
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="card"
            >
              <p className="text-4xl mb-2">{task.category?.icon}</p>
              <p className="font-bold text-dark">{task.category?.name}</p>
              <p className="text-sm text-muted mt-1">
                {task.category?.priceUnit === 'negotiable'
                  ? 'Negotiable pricing'
                  : `₹${task.category?.defaultPrice}/${task.category?.priceUnit}`}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              className="card bg-primary-50 border-primary-100"
            >
              <p className="text-sm text-muted mb-1">Your budget</p>
              <p className="text-3xl font-black text-primary-500">₹{task.budget}</p>
              {task.negotiationAllowed && (
                <p className="text-xs text-primary-400 mt-1 font-medium">Negotiation allowed</p>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="card"
            >
              <p className="text-sm text-muted mb-2">Status timeline</p>
              <div className="space-y-2">
                {task.statusHistory?.map((h, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${h.status === 'completed' ? 'bg-green-500' :
                      h.status === 'cancelled' ? 'bg-red-500' :
                        h.status === 'assigned' ? 'bg-blue-500' : 'bg-primary-500'
                      }`} />
                    <span className="text-dark font-medium capitalize">{h.status}</span>
                    <span className="text-muted ml-auto">
                      {new Date(h.changedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
      <ReviewModal
        isOpen={showReview}
        onClose={() => setShowReview(false)}
        taskId={id}
        revieweeName={task.assignedProId?.name}
        onSuccess={() => { setCanReview(false); fetchData() }}
      />
    </div>
  )
}

export default TaskDetail