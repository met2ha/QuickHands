import React, { createContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '../services/api'

export const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')
    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  const persistAuth = (token, user) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    setToken(token)
    setUser(user)
  }

  const login = useCallback(async (identifier, password) => {
    const response = await authAPI.login({ identifier, password })
    const { token, user } = response.data.data
    persistAuth(token, user)
    return user
  }, [])

  const signup = useCallback(async (data) => {
    const response = await authAPI.signup(data)
    const { token, user } = response.data.data
    persistAuth(token, user)
    return user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
    window.location.href = '/login'
  }, [])

  const updateUser = useCallback((updatedUser) => {
    const merged = { ...user, ...updatedUser }
    localStorage.setItem('user', JSON.stringify(merged))
    setUser(merged)
  }, [user])

  const addRole = useCallback(async (role) => {
    const response = await authAPI.addRole(role)
    const updated = response.data.data.user
    updateUser(updated)
    return updated
  }, [updateUser])

  const switchRole = useCallback(async (role) => {
    const response = await authAPI.switchRole(role)
    const updated = response.data.data.user
    updateUser(updated)
    return updated
  }, [updateUser])

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      signup,
      logout,
      updateUser,
      addRole,
      switchRole,
      isAuthenticated: !!token,
      hasTaskOwnerRole: user?.roles?.includes('taskowner'),
      hasQuickProRole: user?.roles?.includes('quickpro'),
      hasBothRoles: user?.roles?.length === 2,
      activeRole: user?.activeRole,
      isAdmin: user?.isAdmin
    }}>
      {children}
    </AuthContext.Provider>
  )
}