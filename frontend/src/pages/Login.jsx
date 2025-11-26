import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { motion } from 'framer-motion'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Login(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const auth = useAuth()
  const nav = useNavigate()
  const { addToast } = useToast()

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try{
      await auth.login({ email, password })
      addToast('Welcome back! 👋', 'success')
      nav('/')
    }catch(err){
      addToast(err?.response?.data?.message || err.message || 'Login failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md card"
      >
        <h2 className="text-2xl font-semibold mb-4">Login</h2>
        <form onSubmit={submit} className="space-y-3">
          <input
            required
            type="email"
            placeholder="Email"
            value={email}
            onChange={e=>setEmail(e.target.value)}
            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none transition"
            disabled={loading}
          />
          <input
            required
            type="password"
            placeholder="Password"
            value={password}
            onChange={e=>setPassword(e.target.value)}
            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none transition"
            disabled={loading}
          />
          <button
            disabled={loading}
            className="w-full py-2 bg-gradient-to-r from-sky-400 to-blue-500 text-white rounded hover:from-sky-500 hover:to-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading && <LoadingSpinner size="sm" className="border-white border-t-transparent" />}
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <div className="mt-3 text-sm">Don't have an account? <Link to="/signup" className="text-blue-600 hover:underline">Sign up</Link></div>
      </motion.div>
    </div>
  )
}
