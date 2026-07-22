import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import useAuth from './hooks/useAuth'
import Signup from './pages/auth/Signup'
import Login from './pages/auth/Login'
import TaskOwnerDashboard from './pages/taskowner/Dashboard'
import CreateTask from './pages/taskowner/CreateTask'
import MyTasks from './pages/taskowner/MyTasks'
import TaskDetail from './pages/taskowner/TaskDetail'
import QuickProDashboard from './pages/quickpro/Dashboard'
import BrowseTasks from './pages/quickpro/BrowseTasks'
import MyApplications from './pages/quickpro/MyApplications'
import QuickProTaskDetail from './pages/quickpro/TaskDetail'
import Profile from './pages/Profile'
import AdminDashboard from './pages/admin/Dashboard'
import AdminUsers from './pages/admin/Users'
import AdminTasks from './pages/admin/Tasks'
import AdminCategories from './pages/admin/Categories'

const ProtectedRoute = ({ children, role }) => {
  const { isAuthenticated, user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
    </div>
  )
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (role === 'admin' && !user?.isAdmin) return <Navigate to="/login" replace />
  if (role && role !== 'admin' && user?.activeRole !== role) return <Navigate to="/login" replace />
  return children
}

const redirect = (user) => {
  if (user?.isAdmin) return '/admin/dashboard'
  if (user?.activeRole === 'taskowner') return '/taskowner/dashboard'
  if (user?.activeRole === 'quickpro') return '/quickpro/dashboard'
  return '/login'
}

const App = () => {
  const { user, isAuthenticated, loading } = useAuth()

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
    </div>
  )

  return (
    <BrowserRouter>
      <Routes>
        {/* Default */}
        <Route path="/" element={
          isAuthenticated ? <Navigate to={redirect(user)} replace /> : <Navigate to="/login" replace />
        } />

        {/* Auth */}
        <Route path="/login" element={
          isAuthenticated ? <Navigate to={redirect(user)} replace /> : <Login />
        } />
        <Route path="/signup" element={
          isAuthenticated ? <Navigate to={redirect(user)} replace /> : <Signup />
        } />

        {/* TaskOwner */}
        <Route path="/taskowner/dashboard" element={<ProtectedRoute role="taskowner"><TaskOwnerDashboard /></ProtectedRoute>} />
        <Route path="/taskowner/create-task" element={<ProtectedRoute role="taskowner"><CreateTask /></ProtectedRoute>} />
        <Route path="/taskowner/my-tasks" element={<ProtectedRoute role="taskowner"><MyTasks /></ProtectedRoute>} />
        <Route path="/taskowner/tasks/:id" element={<ProtectedRoute role="taskowner"><TaskDetail /></ProtectedRoute>} />

        {/* QuickPro */}
        <Route path="/quickpro/dashboard" element={<ProtectedRoute role="quickpro"><QuickProDashboard /></ProtectedRoute>} />
        <Route path="/quickpro/browse" element={<ProtectedRoute role="quickpro"><BrowseTasks /></ProtectedRoute>} />
        <Route path="/quickpro/applications" element={<ProtectedRoute role="quickpro"><MyApplications /></ProtectedRoute>} />
        <Route path="/quickpro/tasks/:id" element={<ProtectedRoute role="quickpro"><QuickProTaskDetail /></ProtectedRoute>} />

        {/* Shared */}
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute role="admin"><AdminUsers /></ProtectedRoute>} />
        <Route path="/admin/tasks" element={<ProtectedRoute role="admin"><AdminTasks /></ProtectedRoute>} />
        <Route path="/admin/categories" element={<ProtectedRoute role="admin"><AdminCategories /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App