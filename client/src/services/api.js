import axios from 'axios'
import { API_BASE_URL } from '../constants'

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
})

// Attach token to every request automatically
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => Promise.reject(error)
)

// Handle token expiry globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            window.location.href = '/login'
        }
        return Promise.reject(error)
    }
)

// Auth
export const authAPI = {
    signup: (data) => api.post('/auth/signup', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
    addRole: (role) => api.post('/auth/add-role', { role }),
    switchRole: (role) => api.post('/auth/switch-role', { role }),
    checkUsername: (username) => api.get(`/auth/check-username?username=${username}`),
    updateUsername: (username) => api.put('/auth/username', { username }),
    sendVerificationOtp: () => api.post('/auth/send-verification-otp'),
    verifyPhoneOtp: (otp) => api.post('/auth/verify-phone-otp', { otp })
}

// Users
export const userAPI = {
    getMyProfile: () => api.get('/users/me'),
    updateMyProfile: (data) => api.put('/users/me', data),
    getUserById: (id) => api.get(`/users/${id}`),
    getNearbyQuickPros: (params) => api.get('/users/quickpros/nearby', { params }),
    uploadPhoto: (formData) => api.post('/users/me/photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    })
}
// Categories
export const categoryAPI = {
    getAll: () => api.get('/categories'),
    getById: (id) => api.get(`/categories/${id}`)
}

// Tasks
export const taskAPI = {
    create: (data) => api.post('/tasks', data),
    getAll: (params) => api.get('/tasks', { params }),
    getMy: () => api.get('/tasks/my'),
    getById: (id) => api.get(`/tasks/${id}`),
    update: (id, data) => api.put(`/tasks/${id}`, data),
    updateStatus: (id, status) => api.patch(`/tasks/${id}/status`, { status }),
    delete: (id) => api.delete(`/tasks/${id}`)
}

// Applications
export const applicationAPI = {
    apply: (data) => api.post('/applications', data),
    getMyApplications: () => api.get('/applications/my'),
    getTaskApplications: (taskId) => api.get(`/applications/task/${taskId}`),
    accept: (id) => api.patch(`/applications/${id}/accept`),
    reject: (id) => api.patch(`/applications/${id}/reject`),
    withdraw: (id) => api.patch(`/applications/${id}/withdraw`)
}
// Admin
export const adminAPI = {
    getDashboard: () => api.get('/admin/dashboard'),
    getUsers: (params) => api.get('/admin/users', { params }),
    blockUser: (id) => api.patch(`/admin/users/${id}/block`),
    verifyUser: (id) => api.patch(`/admin/users/${id}/verify`),
    getTasks: (params) => api.get('/admin/tasks', { params }),
    getCategories: () => api.get('/admin/categories'),
    toggleCategory: (id) => api.patch(`/admin/categories/${id}/toggle`)
}
// Reviews
export const reviewAPI = {
    create: (data) => api.post('/reviews', data),
    getUserReviews: (userId) => api.get(`/reviews/user/${userId}`),
    canReview: (taskId) => api.get(`/reviews/can-review/${taskId}`)
}

export default api

