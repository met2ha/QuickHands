import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { adminAPI } from '../../services/api'
import Loader from '../../components/common/Loader'
import StatusBadge from '../../components/common/StatusBadge'
import toast from 'react-hot-toast'
import {
  Users, ClipboardList, CheckCircle,
  AlertCircle, TrendingUp, Grid,
  LogOut, Settings
} from 'lucide-react'
import useAuth from '../../hooks/useAuth'

const AdminDashboard = () => {
  const { user, logout } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminAPI.getDashboard()
      .then(res => setData(res.data.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  const navLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: Grid },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/tasks', label: 'Tasks', icon: ClipboardList },
    { to: '/admin/categories', label: 'Categories', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-gray-950 text-white flex">

      {/* Sidebar */}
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
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                window.location.pathname === to
                  ? 'bg-primary-500 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center gap-3 px-4 py-3 mb-2">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">{user?.name?.[0]}</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{user?.name}</p>
              <p className="text-xs text-gray-400">Administrator</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-gray-400 hover:bg-gray-800 hover:text-red-400 transition-all"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 ml-64 p-8">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-black text-white">Dashboard</h1>
          <p className="text-gray-400 mt-1">Platform overview</p>
        </motion.div>

        {loading ? <Loader /> : !data ? null : (
          <>
            {/* User Stats */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              {[
                { label: 'Total Users', value: data.stats.users.total, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                { label: 'Task Owners', value: data.stats.users.taskOwners, icon: Users, color: 'text-green-400', bg: 'bg-green-500/10' },
                { label: 'QuickPros', value: data.stats.users.quickPros, icon: Users, color: 'text-purple-400', bg: 'bg-purple-500/10' },
                { label: 'Pending Verify', value: data.stats.users.pendingVerification, icon: AlertCircle, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className={`${stat.bg} rounded-2xl p-5 border border-gray-800`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm text-gray-400">{stat.label}</p>
                    <stat.icon size={18} className={stat.color} />
                  </div>
                  <p className={`text-4xl font-black ${stat.color}`}>{stat.value}</p>
                </motion.div>
              ))}
            </div>

            {/* Task Stats */}
            <div className="grid grid-cols-5 gap-4 mb-8">
              {[
                { label: 'Total Tasks', value: data.stats.tasks.total, color: 'text-white' },
                { label: 'Open', value: data.stats.tasks.open, color: 'text-green-400' },
                { label: 'Assigned', value: data.stats.tasks.assigned, color: 'text-blue-400' },
                { label: 'Completed', value: data.stats.tasks.completed, color: 'text-primary-400' },
                { label: 'Cancelled', value: data.stats.tasks.cancelled, color: 'text-red-400' },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.06 }}
                  className="bg-gray-900 rounded-2xl p-5 border border-gray-800"
                >
                  <p className="text-xs text-gray-400 mb-2">{stat.label}</p>
                  <p className={`text-3xl font-black ${stat.color}`}>{stat.value}</p>
                </motion.div>
              ))}
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-2 gap-6">

              {/* Recent Users */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-gray-900 rounded-2xl border border-gray-800 p-6"
              >
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-bold text-white">Recent Users</h2>
                  <Link to="/admin/users" className="text-xs text-primary-400 hover:underline">View all</Link>
                </div>
                <div className="space-y-3">
                  {data.recentUsers.map(user => (
                    <div key={user._id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gray-800 rounded-xl flex items-center justify-center">
                          <span className="text-white font-bold text-sm">{user.name[0]}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">{user.name}</p>
                          <p className="text-xs text-gray-400 capitalize">{user.role} · {user.phone}</p>
                        </div>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        user.role === 'quickpro'
                          ? user.idVerified ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                          : 'bg-blue-500/20 text-blue-400'
                      }`}>
                        {user.role === 'quickpro' ? (user.idVerified ? 'Verified' : 'Pending') : 'Owner'}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Recent Tasks */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 }}
                className="bg-gray-900 rounded-2xl border border-gray-800 p-6"
              >
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-bold text-white">Recent Tasks</h2>
                  <Link to="/admin/tasks" className="text-xs text-primary-400 hover:underline">View all</Link>
                </div>
                <div className="space-y-3">
                  {data.recentTasks.map(task => (
                    <div key={task._id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gray-800 rounded-xl flex items-center justify-center text-lg">
                          {task.category?.icon}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white truncate max-w-32">{task.title}</p>
                          <p className="text-xs text-gray-400">{task.taskOwnerId?.name} · ₹{task.budget}</p>
                        </div>
                      </div>
                      <StatusBadge status={task.status} />
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard