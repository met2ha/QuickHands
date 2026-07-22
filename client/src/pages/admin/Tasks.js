import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { adminAPI } from '../../services/api'
import Loader from '../../components/common/Loader'
import StatusBadge from '../../components/common/StatusBadge'
import toast from 'react-hot-toast'
import { Users, Grid, ClipboardList, Settings, LogOut } from 'lucide-react'
import useAuth from '../../hooks/useAuth'

const AdminTasks = () => {
  const { logout } = useAuth()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    setLoading(true)
    const params = {}
    if (filter) params.status = filter
    adminAPI.getTasks(params)
      .then(res => setTasks(res.data.data.tasks))
      .catch(() => toast.error('Failed to load tasks'))
      .finally(() => setLoading(false))
  }, [filter])

  const navLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: Grid },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/tasks', label: 'Tasks', icon: ClipboardList },
    { to: '/admin/categories', label: 'Categories', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-gray-950 text-white flex">
      <div className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col fixed h-full">
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
              <span className="font-black text-white">Q</span>
            </div>
            <div>
              <p className="font-black text-white">QuickHands</p>
              <p className="text-xs text-gray-400">Admin Panel</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              window.location.pathname === to ? 'bg-primary-500 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}>
              <Icon size={18} />{label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-800">
          <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-gray-400 hover:bg-gray-800 hover:text-red-400 transition-all">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      <div className="flex-1 ml-64 p-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-black text-white">Tasks</h1>
          <p className="text-gray-400 mt-1">All tasks on the platform</p>
        </motion.div>

        {/* Filters */}
        <div className="flex gap-2 mb-6">
          {['', 'open', 'assigned', 'in_progress', 'completed', 'cancelled'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filter === s ? 'bg-primary-500 text-white' : 'bg-gray-900 text-gray-400 border border-gray-800 hover:border-gray-600'
              }`}
            >
              {s === '' ? 'All' : s.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </button>
          ))}
        </div>

        {loading ? <Loader /> : (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Task</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Owner</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Worker</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Budget</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Status</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {tasks.map((task, i) => (
                  <motion.tr
                    key={task._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.04 }}
                    className="hover:bg-gray-800/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{task.category?.icon}</span>
                        <div>
                          <p className="font-semibold text-white text-sm">{task.title}</p>
                          <p className="text-xs text-gray-500">{task.category?.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">{task.taskOwnerId?.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-300">{task.assignedProId?.name || <span className="text-gray-600">—</span>}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-primary-400">₹{task.budget}</td>
                    <td className="px-6 py-4"><StatusBadge status={task.status} /></td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {new Date(task.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {tasks.length === 0 && (
              <div className="text-center py-12 text-gray-500">No tasks found</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminTasks