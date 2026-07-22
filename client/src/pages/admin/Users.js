import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { adminAPI } from '../../services/api'
import Loader from '../../components/common/Loader'
import toast from 'react-hot-toast'
import { Users, Grid, ClipboardList, Settings, LogOut, Search, CheckCircle, Shield, ShieldOff } from 'lucide-react'
import useAuth from '../../hooks/useAuth'

const AdminUsers = () => {
  const { user, logout } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const params = {}
      if (filter) params.role = filter
      if (search) params.search = search
      const res = await adminAPI.getUsers(params)
      setUsers(res.data.data.users)
    } catch {
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [filter, search])

  const handleBlock = async (id, name, isBlocked) => {
    try {
      await adminAPI.blockUser(id)
      toast.success(`${name} ${isBlocked ? 'unblocked' : 'blocked'}`)
      fetchUsers()
    } catch {
      toast.error('Failed to update user')
    }
  }

  const handleVerify = async (id, name, isVerified) => {
    try {
      await adminAPI.verifyUser(id)
      toast.success(`${name} ${isVerified ? 'unverified' : 'verified'}`)
      fetchUsers()
    } catch {
      toast.error('Failed to verify user')
    }
  }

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

      {/* Main */}
      <div className="flex-1 ml-64 p-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-black text-white">Users</h1>
          <p className="text-gray-400 mt-1">Manage all platform users</p>
        </motion.div>

        {/* Filters */}
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or phone..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
            />
          </div>
          <div className="flex gap-2">
            {['', 'taskowner', 'quickpro'].map(r => (
              <button
                key={r}
                onClick={() => setFilter(r)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  filter === r ? 'bg-primary-500 text-white' : 'bg-gray-900 text-gray-400 border border-gray-800 hover:border-gray-600'
                }`}
              >
                {r === '' ? 'All' : r === 'taskowner' ? 'Task Owners' : 'QuickPros'}
              </button>
            ))}
          </div>
        </div>

        {loading ? <Loader /> : (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">User</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Role</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Phone</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Joined</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {users.map((u, i) => (
                  <motion.tr
                    key={u._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.04 }}
                    className="hover:bg-gray-800/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gray-800 rounded-xl flex items-center justify-center">
                          <span className="text-white font-bold text-sm">{u.name[0]}</span>
                        </div>
                        <div>
                          <p className="font-semibold text-white text-sm">{u.name}</p>
                          <p className="text-xs text-gray-500">{u.city}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        u.role === 'quickpro' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'
                      }`}>
                        {u.role === 'quickpro' ? '🔧 QuickPro' : '🏠 Task Owner'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">{u.phone}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {u.isBlocked ? (
                          <span className="text-xs px-2 py-1 rounded-full bg-red-500/20 text-red-400 font-medium">Blocked</span>
                        ) : (
                          <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400 font-medium">Active</span>
                        )}
                        {u.role === 'quickpro' && (
                          u.idVerified
                            ? <span className="text-xs px-2 py-1 rounded-full bg-primary-500/20 text-primary-400 font-medium flex items-center gap-1"><CheckCircle size={10} /> Verified</span>
                            : <span className="text-xs px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 font-medium">Unverified</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {u.role === 'quickpro' && (
                          <button
                            onClick={() => handleVerify(u._id, u.name, u.idVerified)}
                            className={`p-2 rounded-lg transition-all ${
                              u.idVerified
                                ? 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30'
                                : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                            }`}
                            title={u.idVerified ? 'Unverify' : 'Verify'}
                          >
                            <CheckCircle size={15} />
                          </button>
                        )}
                        <button
                          onClick={() => handleBlock(u._id, u.name, u.isBlocked)}
                          className={`p-2 rounded-lg transition-all ${
                            u.isBlocked
                              ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                              : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                          }`}
                          title={u.isBlocked ? 'Unblock' : 'Block'}
                        >
                          {u.isBlocked ? <Shield size={15} /> : <ShieldOff size={15} />}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <div className="text-center py-12 text-gray-500">No users found</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminUsers