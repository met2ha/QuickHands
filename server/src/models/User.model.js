const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
      match: [/^[a-z0-9_]+$/, 'Username can only contain lowercase letters, numbers, and underscores']
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true
    },
    phoneVerified: {
      type: Boolean,
      default: false
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false
    },

    // Roles system - can have both
    roles: {
      type: [String],
      enum: ['taskowner', 'quickpro'],
      default: []
    },
    activeRole: {
      type: String,
      enum: ['taskowner', 'quickpro'],
      default: null
    },

    // Shared profile fields
    address: { type: String, trim: true },
    city: { type: String, default: 'Coimbatore' },
    state: { type: String, default: 'Tamil Nadu' },
    bio: { type: String, trim: true },
    profilePhoto: { type: String },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] }
    },

    // QuickPro-specific fields
    skills: [{ type: String, trim: true }],
    experience: { type: String, trim: true },
    availability: { type: Boolean, default: true },
    serviceRadius: { type: Number, default: 10 },
    idVerified: { type: Boolean, default: false },

    // Stats (apply to whichever role earns them)
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    tasksCompleted: { type: Number, default: 0 },

    // Account status
    isActive: { type: Boolean, default: true },
    isBlocked: { type: Boolean, default: false },

    // Admin flag (separate from roles array)
    isAdmin: { type: Boolean, default: false }
  },
  {
    timestamps: true
  }
)

userSchema.index({ location: '2dsphere' })
userSchema.index({ username: 1 })
userSchema.index({ phone: 1 })

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, 12)
})

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password)
}

module.exports = mongoose.model('User', userSchema)