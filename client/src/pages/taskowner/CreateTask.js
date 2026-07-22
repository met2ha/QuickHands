import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../../components/layout/Navbar'
import { taskAPI, categoryAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { ArrowLeft, MapPin, Calendar, IndianRupee, FileText, Tag } from 'lucide-react'

const CreateTask = () => {
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '', category: '', description: '', address: '',
    scheduledDate: '', scheduledTime: '', estimatedDuration: '',
    budget: '', negotiationAllowed: false,
    location: { type: 'Point', coordinates: [76.9558, 11.0168] }
  })

  useEffect(() => {
    categoryAPI.getAll().then(res => setCategories(res.data.data.categories))
  }, [])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await taskAPI.create({
        ...form,
        estimatedDuration: Number(form.estimatedDuration),
        budget: Number(form.budget)
      })
      toast.success('Task posted successfully!')
      navigate('/taskowner/my-tasks')
    } catch (error) {
      const errors = error.response?.data?.errors
      toast.error(errors?.[0]?.message || error.response?.data?.message || 'Failed to create task')
    } finally {
      setLoading(false)
    }
  }

  const sections = [
    { icon: FileText, label: 'Task Details' },
    { icon: MapPin, label: 'Location' },
    { icon: Calendar, label: 'Schedule' },
    { icon: IndianRupee, label: 'Budget' },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-8"
        >
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(-1)}
            className="w-10 h-10 bg-white rounded-xl border border-gray-200 flex items-center justify-center hover:border-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </motion.button>
          <div>
            <h1 className="text-3xl font-black text-dark tracking-tight">Post a Task</h1>
            <p className="text-muted text-sm mt-0.5">Tell workers what you need done</p>
          </div>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Task Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card space-y-5"
          >
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
                <FileText size={16} className="text-primary-500" />
              </div>
              <h2 className="font-bold text-dark">Task Details</h2>
            </div>

            <div>
              <label className="label">Task Title</label>
              <input
                type="text" name="title" value={form.title}
                onChange={handleChange}
                placeholder="e.g. Fix leaking pipe in bathroom"
                className="input-field" required
              />
            </div>

            <div>
              <label className="label">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className="input-field" required>
                <option value="">Select a category</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>
                    {cat.icon} {cat.name} {cat.priceUnit !== 'negotiable' ? `· ₹${cat.defaultPrice}/${cat.priceUnit}` : '· Negotiable'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Description</label>
              <textarea
                name="description" value={form.description}
                onChange={handleChange}
                placeholder="Describe what needs to be done in detail..."
                rows={4} className="input-field resize-none" required
              />
            </div>
          </motion.div>

          {/* Location */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="card space-y-4"
          >
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                <MapPin size={16} className="text-blue-500" />
              </div>
              <h2 className="font-bold text-dark">Location</h2>
            </div>
            <div>
              <label className="label">Full Address</label>
              <input
                type="text" name="address" value={form.address}
                onChange={handleChange}
                placeholder="e.g. 123 Anna Nagar, Coimbatore"
                className="input-field" required
              />
            </div>
          </motion.div>

          {/* Schedule */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card space-y-4"
          >
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center">
                <Calendar size={16} className="text-orange-500" />
              </div>
              <h2 className="font-bold text-dark">Schedule</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Date</label>
                <input type="date" name="scheduledDate" value={form.scheduledDate}
                  onChange={handleChange} className="input-field"
                  min={new Date().toISOString().split('T')[0]} required />
              </div>
              <div>
                <label className="label">Time</label>
                <input type="time" name="scheduledTime" value={form.scheduledTime}
                  onChange={handleChange} className="input-field" required />
              </div>
            </div>
            <div>
              <label className="label">Estimated Duration (hours)</label>
              <input type="number" name="estimatedDuration" value={form.estimatedDuration}
                onChange={handleChange} placeholder="e.g. 2" min="1"
                className="input-field" required />
            </div>
          </motion.div>

          {/* Budget */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="card space-y-4"
          >
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
                <IndianRupee size={16} className="text-green-500" />
              </div>
              <h2 className="font-bold text-dark">Budget</h2>
            </div>
            <div>
              <label className="label">Your Budget (₹)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted font-semibold">₹</span>
                <input type="number" name="budget" value={form.budget}
                  onChange={handleChange} placeholder="500"
                  min="0" className="input-field pl-8" required />
              </div>
            </div>
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${form.negotiationAllowed ? 'bg-primary-500 border-primary-500' : 'border-gray-300 group-hover:border-primary-400'}`}>
                {form.negotiationAllowed && <span className="text-white text-xs font-bold">✓</span>}
              </div>
              <input type="checkbox" name="negotiationAllowed" checked={form.negotiationAllowed}
                onChange={handleChange} className="hidden" />
              <div>
                <p className="text-sm font-semibold text-dark">Allow price negotiation</p>
                <p className="text-xs text-muted">Workers can propose a different price</p>
              </div>
            </label>
          </motion.div>

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={loading}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              '🚀 Post Task'
            )}
          </motion.button>
        </form>
      </div>
    </div>
  )
}

export default CreateTask