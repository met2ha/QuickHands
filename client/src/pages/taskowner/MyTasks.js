import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../components/layout/Navbar'
import Loader from '../../components/common/Loader'
import StatusBadge from '../../components/common/StatusBadge'
import { taskAPI } from '../../services/api'
import { PlusCircle, ClipboardList } from 'lucide-react'
import toast from 'react-hot-toast'

const MyTasks = () => {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    taskAPI.getMy()
      .then(res => setTasks(res.data.data.tasks))
      .catch(() => toast.error('Failed to load tasks'))
      .finally(() => setLoading(false))
  }, [])

  const filters = ['all', 'open', 'assigned', 'in_progress', 'completed', 'cancelled']
  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter)

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl font-black text-dark tracking-tight">My Tasks</h1>
            <p className="text-muted mt-1">{tasks.length} tasks total</p>
          </div>
          <Link to="/taskowner/create-task" className="btn-primary flex items-center gap-2 text-sm">
            <PlusCircle size={16} /> Post Task
          </Link>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide"
        >
          {filters.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                filter === f
                  ? 'bg-primary-500 text-white shadow-md shadow-primary-200'
                  : 'bg-white text-muted border border-gray-200 hover:border-primary-300 hover:text-primary-500'
              }`}
            >
              {f === 'all' ? 'All Tasks' : f.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </button>
          ))}
        </motion.div>

        {loading ? <Loader /> : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card text-center py-16"
          >
            <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <ClipboardList size={36} className="text-gray-400" />
            </div>
            <p className="font-semibold text-dark">No tasks found</p>
            <p className="text-sm text-muted mt-1">Try a different filter or post a new task</p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {filtered.map((task, i) => (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <Link
                  to={`/taskowner/tasks/${task._id}`}
                  className="card-hover flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-2xl">
                      {task.category?.icon}
                    </div>
                    <div>
                      <p className="font-bold text-dark">{task.title}</p>
                      <p className="text-sm text-muted mt-0.5">
                        ₹{task.budget} · {new Date(task.scheduledDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                      {task.assignedProId && (
                        <p className="text-xs text-primary-500 font-semibold mt-1">
                          👷 {task.assignedProId.name}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex-shrink-0 ml-4">
                    <StatusBadge status={task.status} />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyTasks