import React, { createContext, useContext, useEffect, useState } from 'react'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('rw_user')) || null
    } catch (e) {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem('rw_token') || null)

  useEffect(() => {
    if (token) localStorage.setItem('rw_token', token)
    else localStorage.removeItem('rw_token')
  }, [token])

  useEffect(() => {
    if (user) localStorage.setItem('rw_user', JSON.stringify(user))
    else localStorage.removeItem('rw_user')
  }, [user])

  const signup = async ({ name, email, password }) => {
    const res = await axios.post(`${API_BASE}/auth/signup`, { name, email, password })
    return res.data
  }

  const login = async ({ email, password }) => {
    const res = await axios.post(`${API_BASE}/auth/login`, { email, password })
    const { token: t, user: u } = res.data
    setToken(t)
    setUser(u)
    return res.data
  }

  const logout = () => {
    setUser(null)
    setToken(null)
  }

  const authFetch = (url, opts = {}) => {
    const headers = opts.headers || {}
    if (token) headers['Authorization'] = `Bearer ${token}`
    return fetch(`${API_BASE}${url}`, { ...opts, headers })
  }

  return (
    <AuthContext.Provider value={{ user, token, signup, login, logout, authFetch }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
