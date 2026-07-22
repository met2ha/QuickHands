import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import useAuth from '../../hooks/useAuth'
import toast from 'react-hot-toast'
import { ArrowRight, User, Lock, Phone } from 'lucide-react'

const Signup = () => {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', phone: '', password: '', role: 'taskowner' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.phone.length !== 10) {
      toast.error('Enter a valid 10-digit phone number')
      return
    }
    setLoading(true)
    try {
      const user = await signup(form)
      toast.success(`Welcome to QuickHands, ${user.name.split(' ')[0]}! Your username is @${user.username}`)
      navigate(user.role === 'taskowner' ? '/taskowner/dashboard' : '/quickpro/dashboard')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-10 relative overflow-hidden">

      <div className="absolute top-0 right-0 w-96 h-96 bg-primary-100 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-primary-200 rounded-full blur-3xl opacity-30 translate-y-1/2 -translate-x-1/2" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-200">
            <span className="text-white font-black text-2xl">Q</span>
          </div>
          <h1 className="text-3xl font-black text-dark tracking-tight">
            Join Quick<span className="text-primary-500">Hands</span>
          </h1>
          <p className="text-muted mt-1">Create your free account</p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {[
            { role: 'taskowner', emoji: '🏠', title: 'Task Owner', desc: 'I need work done' },
            { role: 'quickpro', emoji: '🔧', title: 'QuickPro', desc: 'I provide services' },
          ].map(({ role, emoji, title, desc }) => (
            <motion.button
              key={role}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setForm({ ...form, role })}
              className={`p-5 rounded-2xl border-2 text-left transition-all duration-200 ${
                form.role === role
                  ? 'border-primary-500 bg-primary-50 shadow-md shadow-primary-100'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="text-3xl mb-2">{emoji}</div>
              <div className="font-bold text-sm text-dark">{title}</div>
              <div className="text-xs text-muted mt-0.5">{desc}</div>
            </motion.button>
          ))}
        </div>

        <p className="text-xs text-muted text-center mb-4">
          💡 You can add the other role later from your profile
        </p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 p-8"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <div className="relative">
                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  className="input-field pl-11"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Phone Number</label>
              <div className="flex border-2 border-gray-100 rounded-xl overflow-hidden focus-within:border-primary-400 bg-white">
                <div className="flex items-center gap-1.5 px-3 bg-gray-50 border-r border-gray-100">
                  <span>🇮🇳</span>
                  <span className="text-sm font-medium text-muted">+91</span>
                </div>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                  placeholder="10-digit mobile number"
                  className="flex-1 px-3 py-3 outline-none bg-white text-dark placeholder-gray-400"
                  required
                  maxLength={10}
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimum 6 characters"
                  className="input-field pl-11"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.97 }}
              className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Create Account <ArrowRight size={18} /></>
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-muted mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-500 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default Signup