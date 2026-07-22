import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../components/layout/Navbar'
import Loader from '../../components/common/Loader'
import StatusBadge from '../../components/common/StatusBadge'
import { taskAPI } from '../../services/api'
import { PlusCircle, ClipboardList, TrendingUp, CheckCircle, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import useAuth from '../../hooks/useAuth'

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4 }
}

const Dashboard = () => {
  const { user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    taskAPI.getMy()
      .then(res => setTasks(res.data.data.tasks))
      .catch(() => toast.error('Failed to load tasks'))
      .finally(() => setLoading(false))
  }, [])

  const stats = [
    { label: 'Total Tasks', value: tasks.length, color: 'bg-gray-50', text: 'text-dark', icon: ClipboardList },
    { label: 'Open', value: tasks.filter(t => t.status === 'open').length, color: 'bg-green-50', text: 'text-green-600', icon: TrendingUp },
    { label: 'Assigned', value: tasks.filter(t => t.status === 'assigned').length, color: 'bg-blue-50', text: 'text-blue-600', icon: Clock },
    { label: 'Completed', value: tasks.filter(t => t.status === 'completed').length, color: 'bg-primary-50', text: 'text-primary-600', icon: CheckCircle },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Header */}
        <motion.div {...fadeUp} className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-dark tracking-tight">
              Hey, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="text-muted mt-1">Manage your tasks and find workers</p>
          </div>
          <Link to="/taskowner/create-task" className="btn-primary flex items-center gap-2 text-sm">
            <PlusCircle size={18} /> Post a Task
          </Link>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              className={`${stat.color} rounded-2xl p-5 border border-transparent`}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-muted">{stat.label}</p>
                <stat.icon size={18} className={stat.text} />
              </div>
              <p className={`text-4xl font-black ${stat.text}`}>{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Recent Tasks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title">Recent Tasks</h2>
            <Link to="/taskowner/my-tasks" className="text-sm text-primary-500 font-semibold hover:underline">
              View all →
            </Link>
          </div>

          {loading ? <Loader /> : tasks.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
                <ClipboardList size={36} className="text-gray-400" />
              </div>
              <p className="font-semibold text-dark">No tasks yet</p>
              <p className="text-sm text-muted mt-1 mb-6">Post your first task to get started</p>
              <Link to="/taskowner/create-task" className="btn-primary inline-flex items-center gap-2">
                <PlusCircle size={16} /> Post a Task
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {tasks.slice(0, 5).map((task, i) => (
                <motion.div
                  key={task._id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.06 }}
                >
                  <Link
                    to={`/taskowner/tasks/${task._id}`}
                    className="flex items-center justify-between p-4 rounded-xl border-2 border-transparent hover:border-primary-100 hover:bg-primary-50/50 transition-all duration-200 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-lg group-hover:bg-white transition-colors">
                        {task.category?.icon}
                      </div>
                      <div>
                        <p className="font-semibold text-dark">{task.title}</p>
                        <p className="text-sm text-muted">
                          ₹{task.budget} · {new Date(task.scheduledDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={task.status} />
                  </Link>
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