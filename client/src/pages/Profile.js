import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../components/layout/Navbar'
import { userAPI, authAPI } from '../services/api'
import useAuth from '../hooks/useAuth'
import toast from 'react-hot-toast'
import { Phone, Edit2, Plus, AtSign, MapPin, Briefcase, FileText, CheckCircle, X } from 'lucide-react'
import { Camera } from 'lucide-react'

const Profile = () => {
  const { user, updateUser, addRole, hasBothRoles } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [addingRole, setAddingRole] = useState(false)
  const [editingUsername, setEditingUsername] = useState(false)
  const [newUsername, setNewUsername] = useState(user?.username || '')
  const [usernameStatus, setUsernameStatus] = useState(null)
  const [checkingUsername, setCheckingUsername] = useState(false)

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    address: user?.address || '',
    bio: user?.bio || '',
    skills: user?.skills?.join(', ') || '',
    experience: user?.experience || '',
    availability: user?.availability ?? true,
  })

  const resetForm = () => {
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      address: user?.address || '',
      bio: user?.bio || '',
      skills: user?.skills?.join(', ') || '',
      experience: user?.experience || '',
      availability: user?.availability ?? true,
    })
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = { ...form }
      if (user?.activeRole === 'quickpro') {
        data.skills = form.skills.split(',').map(s => s.trim()).filter(Boolean)
      }
      const res = await userAPI.updateMyProfile(data)
      updateUser(res.data.data.user)
      toast.success('Profile updated!')
      setIsEditing(false)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update')
    } finally {
      setLoading(false)
    }
  }
  const fileInputRef = useRef(null)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)

  const handlePhotoClick = () => fileInputRef.current?.click()

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB')
      return
    }

    setUploadingPhoto(true)
    try {
      const formData = new FormData()
      formData.append('photo', file)
      const res = await userAPI.uploadPhoto(formData)
      updateUser({ profilePhoto: res.data.data.profilePhoto })
      toast.success('Profile photo updated!')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload photo')
    } finally {
      setUploadingPhoto(false)
    }
  }

  const photoUrl = user?.profilePhoto ? `http://localhost:8000${user.profilePhoto}` : null
  const handleAddRole = async (role) => {
    setAddingRole(true)
    try {
      await addRole(role)
      toast.success(`${role === 'taskowner' ? 'Task Owner' : 'QuickPro'} role added! You can now switch between modes.`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add role')
    } finally {
      setAddingRole(false)
    }
  }

  const checkUsername = async (value) => {
    setNewUsername(value)
    if (value === user.username) { setUsernameStatus(null); return }
    if (value.length < 3) { setUsernameStatus({ available: false, message: 'Too short' }); return }
    setCheckingUsername(true)
    try {
      const res = await authAPI.checkUsername(value)
      setUsernameStatus(res.data.data)
    } catch {
      setUsernameStatus({ available: false, message: 'Error checking' })
    } finally {
      setCheckingUsername(false)
    }
  }

  const handleUpdateUsername = async () => {
    if (!usernameStatus?.available) return
    try {
      const res = await authAPI.updateUsername(newUsername)
      updateUser(res.data.data.user)
      toast.success('Username updated!')
      setEditingUsername(false)
      setUsernameStatus(null)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update username')
    }
  }

  const missingRole = !hasBothRoles
    ? (user?.roles?.includes('taskowner') ? 'quickpro' : 'taskowner')
    : null

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">

        <div className="flex items-center justify-between mb-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-black text-dark tracking-tight"
          >
            My Profile
          </motion.h1>

          {!isEditing && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsEditing(true)}
              className="btn-secondary flex items-center gap-1.5 text-sm"
            >
              <Edit2 size={14} /> Edit Profile
            </motion.button>
          )}
        </div>

        {/* Profile Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="card mb-6 bg-gradient-to-br from-primary-500 to-primary-600 text-white border-0"
        >
          <div className="flex items-center gap-5">
          <div className="relative flex-shrink-0">
  <div
    onClick={isEditing ? handlePhotoClick : undefined}
    className={`w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center backdrop-blur-sm overflow-hidden relative ${
      isEditing ? 'cursor-pointer group' : ''
    }`}
  >
    {photoUrl ? (
      <img src={photoUrl} alt={user?.name} className="w-full h-full object-cover" />
    ) : (
      <span className="text-white font-black text-3xl">{user?.name?.[0]}</span>
    )}
    {isEditing && (
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
        {uploadingPhoto ? (
          <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
        ) : (
          <Camera size={20} className="text-white" />
        )}
      </div>
    )}
  </div>
  {isEditing && (
    <input
      ref={fileInputRef}
      type="file"
      accept="image/jpeg,image/png,image/webp"
      onChange={handlePhotoChange}
      className="hidden"
    />
  )}
</div>
            <div className="flex-1 min-w-0">
              <p className="font-black text-2xl truncate">{user?.name}</p>

              {!editingUsername ? (
                <button
                  onClick={() => setEditingUsername(true)}
                  className="flex items-center gap-1.5 text-primary-100 text-sm mt-0.5 hover:text-white transition-colors group"
                >
                  <AtSign size={13} />
                  {user?.username}
                  <Edit2 size={11} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ) : (
                <div className="mt-1">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <AtSign size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        autoFocus
                        value={newUsername}
                        onChange={e => checkUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                        className="bg-white/95 text-dark text-sm rounded-lg pl-7 pr-2 py-1 outline-none w-40"
                      />
                    </div>
                    <button onClick={handleUpdateUsername} disabled={!usernameStatus?.available}
                      className="text-xs bg-white text-primary-600 px-2 py-1 rounded-lg font-semibold disabled:opacity-50">
                      Save
                    </button>
                    <button onClick={() => { setEditingUsername(false); setNewUsername(user.username); setUsernameStatus(null) }}
                      className="text-xs text-primary-100 underline">
                      Cancel
                    </button>
                  </div>
                  {usernameStatus && (
                    <p className={`text-xs mt-1 ${usernameStatus.available ? 'text-green-200' : 'text-red-200'}`}>
                      {checkingUsername ? 'Checking...' : usernameStatus.message}
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center gap-4 mt-2">
                <span className="flex items-center gap-1.5 text-sm text-primary-100">
                  <Phone size={13} /> {user?.phone}
                </span>
                {user?.rating > 0 && (
                  <span className="text-sm text-primary-100">⭐ {user.rating}</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            {user?.roles?.map(role => (
              <span key={role} className={`text-xs px-3 py-1 rounded-full font-semibold ${role === user.activeRole ? 'bg-white text-primary-600' : 'bg-white/20 text-white'
                }`}>
                {role === 'taskowner' ? '🏠 Task Owner' : '🔧 QuickPro'}
                {role === user.activeRole && ' (active)'}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Add Role Card */}
        {missingRole && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="card mb-6 border-2 border-dashed border-primary-200 bg-primary-50/30"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary-100 rounded-2xl flex items-center justify-center text-2xl">
                  {missingRole === 'taskowner' ? '🏠' : '🔧'}
                </div>
                <div>
                  <p className="font-bold text-dark">
                    {missingRole === 'taskowner' ? 'Want to post tasks too?' : 'Want to earn money too?'}
                  </p>
                  <p className="text-sm text-muted">
                    {missingRole === 'taskowner' ? 'Add Task Owner role to hire workers' : 'Add QuickPro role to find work nearby'}
                  </p>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => handleAddRole(missingRole)}
                disabled={addingRole}
                className="btn-primary flex items-center gap-1.5 text-sm px-4"
              >
                <Plus size={15} /> {addingRole ? 'Adding...' : 'Add'}
              </motion.button>
            </div>
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {!isEditing ? (
            /* VIEW MODE */
            <motion.div
              key="view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className="card space-y-4">
                <h2 className="font-bold text-dark flex items-center gap-2">
                  <div className="w-7 h-7 bg-primary-50 rounded-lg flex items-center justify-center">
                    <FileText size={14} className="text-primary-500" />
                  </div>
                  Basic Info
                </h2>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted text-xs mb-1">Email</p>
                    <p className="font-medium text-dark">{user?.email || '—'}</p>
                  </div>
                  <div>
                    <p className="text-muted text-xs mb-1 flex items-center gap-1"><MapPin size={11} /> Address</p>
                    <p className="font-medium text-dark">{user?.address || '—'}</p>
                  </div>
                </div>
                <div>
                  <p className="text-muted text-xs mb-1">Bio</p>
                  <p className="font-medium text-dark text-sm">{user?.bio || 'No bio added yet'}</p>
                </div>
              </div>

              {user?.activeRole === 'quickpro' && (
                <div className="card space-y-4">
                  <h2 className="font-bold text-dark flex items-center gap-2">
                    <div className="w-7 h-7 bg-orange-50 rounded-lg flex items-center justify-center">
                      <Briefcase size={14} className="text-orange-500" />
                    </div>
                    Professional Info
                  </h2>
                  <div>
                    <p className="text-muted text-xs mb-2">Skills</p>
                    <div className="flex gap-2 flex-wrap">
                      {user?.skills?.length > 0 ? user.skills.map(s => (
                        <span key={s} className="bg-primary-50 text-primary-600 text-xs px-3 py-1 rounded-full font-medium capitalize">{s}</span>
                      )) : <p className="text-sm text-muted">No skills added yet</p>}
                    </div>
                  </div>
                  <div>
                    <p className="text-muted text-xs mb-1">Experience</p>
                    <p className="font-medium text-dark text-sm">{user?.experience || '—'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${user?.availability ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <p className="text-sm font-medium text-dark">
                      {user?.availability ? 'Available for new tasks' : 'Currently unavailable'}
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            /* EDIT MODE */
            <motion.form
              key="edit"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <div className="card space-y-4">
                <h2 className="font-bold text-dark flex items-center gap-2">
                  <div className="w-7 h-7 bg-primary-50 rounded-lg flex items-center justify-center">
                    <Phone size={14} className="text-primary-500" />
                  </div>
                  Basic Info
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Full Name</label>
                    <input name="name" value={form.name} onChange={handleChange} className="input-field" />
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <input name="email" type="email" value={form.email} onChange={handleChange} className="input-field" placeholder="Optional" />
                  </div>
                </div>
                <div>
                  <label className="label">Address</label>
                  <input name="address" value={form.address} onChange={handleChange} className="input-field" placeholder="Your address" />
                </div>
                <div>
                  <label className="label">Bio</label>
                  <textarea name="bio" value={form.bio} onChange={handleChange} rows={3} className="input-field resize-none" placeholder="Tell us about yourself..." />
                </div>
              </div>

              {user?.activeRole === 'quickpro' && (
                <div className="card space-y-4">
                  <h2 className="font-bold text-dark flex items-center gap-2">
                    <div className="w-7 h-7 bg-orange-50 rounded-lg flex items-center justify-center">🔧</div>
                    Professional Info
                  </h2>
                  <div>
                    <label className="label">Skills <span className="text-muted font-normal text-xs">(comma separated)</span></label>
                    <input name="skills" value={form.skills} onChange={handleChange} className="input-field" placeholder="e.g. plumbing, electrical, cleaning" />
                  </div>
                  <div>
                    <label className="label">Experience</label>
                    <input name="experience" value={form.experience} onChange={handleChange} className="input-field" placeholder="e.g. 5 years in plumbing" />
                  </div>
                  <label className="flex items-center gap-3 cursor-pointer group p-3 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className={`w-11 h-6 rounded-full transition-all duration-200 relative ${form.availability ? 'bg-primary-500' : 'bg-gray-300'}`}>
                      <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200 ${form.availability ? 'left-5' : 'left-0.5'}`} />
                      <input type="checkbox" name="availability" checked={form.availability} onChange={handleChange} className="hidden" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-dark">Available for new tasks</p>
                      <p className="text-xs text-muted">Turn off when you're busy</p>
                    </div>
                  </label>
                </div>
              )}

              <div className="flex gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => { setIsEditing(false); resetForm() }}
                  className="btn-ghost flex-1 flex items-center justify-center gap-2 border-2 border-gray-200"
                >
                  <X size={16} /> Cancel
                </motion.button>
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileTap={{ scale: 0.97 }}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <><CheckCircle size={16} /> Save Changes</>
                  )}
                </motion.button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default Profile