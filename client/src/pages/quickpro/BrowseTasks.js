import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../components/layout/Navbar'
import Loader from '../../components/common/Loader'
import { taskAPI, categoryAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { MapPin, Clock, IndianRupee, Search, ChevronRight } from 'lucide-react'

const BrowseTasks = () => {
  const navigate = useNavigate()
  const [tasks, setTasks] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  const fetchTasks = async () => {
    setLoading(true)
    try {
      const params = {}
      if (filter) params.category = filter
      const res = await taskAPI.getAll(params)
      setTasks(res.data.tasks)
    } catch {
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    categoryAPI.getAll().then(res => setCategories(res.data.data.categories))
  }, [])

  useEffect(() => { fetchTasks() }, [filter])

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-black text-dark tracking-tight">Browse Tasks</h1>
          <p className="text-muted mt-1">{tasks.length} open tasks available</p>
        </motion.div>

        {/* Category filters */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex gap-2 overflow-x-auto pb-3 mb-6"
        >
          <button
            onClick={() => setFilter('')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
              !filter ? 'bg-primary-500 text-white shadow-md shadow-primary-200' : 'bg-white text-muted border border-gray-200 hover:border-primary-300'
            }`}
          >
            All Tasks
          </button>
          {categories.map(cat => (
            <button
              key={cat._id}
              onClick={() => setFilter(cat._id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                filter === cat._id ? 'bg-primary-500 text-white shadow-md shadow-primary-200' : 'bg-white text-muted border border-gray-200 hover:border-primary-300'
              }`}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </motion.div>

        {loading ? <Loader /> : tasks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card text-center py-16"
          >
            <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <Search size={36} className="text-gray-400" />
            </div>
            <p className="font-semibold text-dark">No open tasks found</p>
            <p className="text-sm text-muted mt-1">Check back later or try a different category</p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {tasks.map((task, i) => (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                onClick={() => navigate(`/quickpro/tasks/${task._id}`)}
                className="card-hover"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0">
                      {task.category?.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-dark text-lg leading-tight">{task.title}</h3>
                      <p className="text-sm text-muted">{task.category?.name}</p>
                    </div>
                  </div>
                  <span className="badge bg-green-100 text-green-700 flex-shrink-0">Open</span>
                </div>

                <p className="text-sm text-muted line-clamp-2 mb-4 ml-15">{task.description}</p>

                <div className="flex items-center gap-4 text-sm text-muted flex-wrap">
                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-primary-400" />
                    {task.address}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <IndianRupee size={14} className="text-primary-400" />
                    ₹{task.budget} {task.negotiationAllowed && <span className="text-green-600 text-xs">(Negotiable)</span>}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock size={14} className="text-primary-400" />
                    {task.estimatedDuration}hr · {new Date(task.scheduledDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </span>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <p className="text-sm text-muted">
                    By <span className="font-semibold text-dark">{task.taskOwnerId?.name}</span>
                  </p>
                  <span className="flex items-center gap-1 text-sm font-semibold text-primary-500">
                    View & Apply <ChevronRight size={16} />
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default BrowseTasks