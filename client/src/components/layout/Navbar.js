import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import useAuth from '../../hooks/useAuth'
import toast from 'react-hot-toast'
import {
  LogOut, User, Home, PlusCircle,
  List, Search, FileText, Menu, X, Repeat
} from 'lucide-react'

const Navbar = () => {
  const { user, logout, switchRole, hasBothRoles } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [switching, setSwitching] = useState(false)

  const isActive = (path) => location.pathname === path

  const taskOwnerLinks = [
    { to: '/taskowner/dashboard', label: 'Dashboard', icon: Home },
    { to: '/taskowner/create-task', label: 'Post Task', icon: PlusCircle },
    { to: '/taskowner/my-tasks', label: 'My Tasks', icon: List },
  ]

  const quickProLinks = [
    { to: '/quickpro/dashboard', label: 'Dashboard', icon: Home },
    { to: '/quickpro/browse', label: 'Browse Tasks', icon: Search },
    { to: '/quickpro/applications', label: 'Applications', icon: FileText },
  ]

  const links = user?.activeRole === 'taskowner' ? taskOwnerLinks : quickProLinks

  const handleSwitchRole = async () => {
    setSwitching(true)
    try {
      const newRole = user.activeRole === 'taskowner' ? 'quickpro' : 'taskowner'
      await switchRole(newRole)
      toast.success(`Switched to ${newRole === 'taskowner' ? 'Task Owner' : 'QuickPro'} mode`)
      navigate(newRole === 'taskowner' ? '/taskowner/dashboard' : '/quickpro/dashboard')
    } catch (error) {
      toast.error('Failed to switch role')
    } finally {
      setSwitching(false)
    }
  }

  return (
    <>
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 bg-primary-500 rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                <span className="text-white font-black text-base">Q</span>
              </div>
              <span className="font-black text-dark text-lg tracking-tight hidden sm:block">
                Quick<span className="text-primary-500">Hands</span>
              </span>
            </Link>

            {/* Desktop Links */}
            <div className="hidden md:flex items-center gap-1">
              {links.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${isActive(to)
                    ? 'text-primary-600 bg-primary-50'
                    : 'text-muted hover:text-dark hover:bg-gray-50'
                    }`}
                >
                  <Icon size={15} />
                  {label}
                  {isActive(to) && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute inset-0 bg-primary-50 rounded-xl -z-10"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                    />
                  )}
                </Link>
              ))}
            </div>

            {/* Right */}
            <div className="hidden md:flex items-center gap-2">
              {hasBothRoles ? (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSwitchRole}
                  disabled={switching}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-primary-600 bg-primary-50 hover:bg-primary-100 transition-all"
                >
                  <Repeat size={14} className={switching ? 'animate-spin' : ''} />
                  {user?.activeRole === 'taskowner' ? 'Switch to QuickPro' : 'Switch to Owner'}
                </motion.button>
              ) : (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/profile')}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-orange-600 bg-orange-50 hover:bg-orange-100 transition-all"
                >
                  <Repeat size={14} />
                  Become a {user?.activeRole === 'taskowner' ? 'QuickPro' : 'Task Owner'}
                </motion.button>
              )}
              <Link
                to="/profile"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-muted hover:text-dark hover:bg-gray-50 transition-all"
              >
                <div className="w-7 h-7 bg-primary-500 rounded-lg flex items-center justify-center">
                  <span className="text-white text-xs font-bold">{user?.name?.[0]}</span>
                </div>
                <span>{user?.name?.split(' ')[0]}</span>
              </Link>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-muted hover:text-red-500 hover:bg-red-50 transition-all"
              >
                <LogOut size={15} />
              </button>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="md:hidden fixed top-16 left-0 right-0 bg-white border-b border-gray-100 shadow-lg z-40 px-4 py-4 space-y-1"
          >
            {links.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive(to)
                  ? 'bg-primary-50 text-primary-600'
                  : 'text-dark hover:bg-gray-50'
                  }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            ))}

            {hasBothRoles ? (
              <button
                onClick={() => { handleSwitchRole(); setMobileOpen(false) }}
                disabled={switching}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-primary-600 bg-primary-50"
              >
                <Repeat size={18} />
                {user?.activeRole === 'taskowner' ? 'Switch to QuickPro' : 'Switch to Owner'}
              </button>
            ) : (
              <button
                onClick={() => { navigate('/profile'); setMobileOpen(false) }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-orange-600 bg-orange-50"
              >
                <Repeat size={18} />
                Become a {user?.activeRole === 'taskowner' ? 'QuickPro' : 'Task Owner'}
              </button>
            )}

            <div className="border-t border-gray-100 pt-2 mt-2 space-y-1">
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-dark hover:bg-gray-50"
              >
                <User size={18} /> Profile
              </Link>
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50"
              >
                <LogOut size={18} /> Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default Navbar