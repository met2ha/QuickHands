const express = require('express')
const cors = require('cors')
const morgan = require('morgan')

const app = express()

// CORS
app.use(cors({
    origin: '*',
    credentials: true
}))

// Request logging
app.use(morgan('dev'))

// Parse incoming JSON
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

const authRoutes = require('./routes/auth.routes')
const userRoutes = require('./routes/user.routes')
const categoryRoutes = require('./routes/category.routes')
const taskRoutes = require('./routes/task.routes')
const applicationRoutes = require('./routes/application.routes')
const adminRoutes = require('./routes/admin.routes')
const reviewRoutes = require('./routes/review.routes')

app.use('/uploads', express.static('uploads'))
app.use('/api/reviews', reviewRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/applications', applicationRoutes)

// Health check route
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'QuickHands API is running',
        version: '1.0.0'
    })
})

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    })
})

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error'
    })
})

module.exports = app