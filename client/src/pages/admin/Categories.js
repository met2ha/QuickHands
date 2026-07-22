import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { adminAPI } from '../../services/api'
import Loader from '../../components/common/Loader'
import toast from 'react-hot-toast'
import { Users, Grid, ClipboardList, Settings, LogOut, ToggleLeft, ToggleRight } from 'lucide-react'
import useAuth from '../../hooks/useAuth'

const AdminCategories = () => {
  const { logout } = useAuth()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminAPI.getCategories()
      .then(res => setCategories(res.data.data.categories))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }, [])

  const handleToggle = async (id, name, isActive) => {
    try {
      await adminAPI.toggleCategory(id)
      toast.success(`${name} ${isActive ? 'deactivated' : 'activated'}`)
      setCategories(prev => prev.map(c => c._id === id ? { ...c, isActive: !c.isActive } : c))
    } catch {
      toast.error('Failed to update category')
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
          <h1 className="text-3xl font-black text-white">Categories</h1>
          <p className="text-gray-400 mt-1">Manage service categories</p>
        </motion.div>

        {loading ? <Loader /> : (
          <div className="grid grid-cols-3 gap-4">
            {categories.map((cat, i) => (
              <motion.div
                key={cat._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className={`bg-gray-900 rounded-2xl border p-6 transition-all ${
                  cat.isActive ? 'border-gray-800' : 'border-gray-800 opacity-50'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <span className="text-4xl">{cat.icon}</span>
                  <button
                    onClick={() => handleToggle(cat._id, cat.name, cat.isActive)}
                    className={`transition-colors ${cat.isActive ? 'text-primary-400' : 'text-gray-600'}`}
                  >
                    {cat.isActive
                      ? <ToggleRight size={28} />
                      : <ToggleLeft size={28} />
                    }
                  </button>
                </div>
                <h3 className="font-bold text-white text-lg">{cat.name}</h3>
                <p className="text-sm text-gray-400 mt-1">
                  {cat.priceUnit === 'negotiable'
                    ? 'Negotiable pricing'
                    : `₹${cat.defaultPrice} per ${cat.priceUnit}`}
                </p>
                <div className="mt-4 pt-4 border-t border-gray-800">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    cat.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {cat.isActive ? 'Active' : 'Inactive'}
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

export default AdminCategories