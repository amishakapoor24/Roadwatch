import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import ReportCard from '../components/ReportCard'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Profile() {
  const { authFetch, user, logout } = useAuth()
  const { addToast } = useToast()
  const nav = useNavigate()
  const [myReports, setMyReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ total: 0, thisMonth: 0 })

  const loadMyReports = async () => {
    setLoading(true)
    try {
      const res = await authFetch('/myreports')
      const data = await res.json()
      const reports = data.reports || []
      setMyReports(reports)
      
      // Calculate stats
      const now = new Date()
      const thisMonth = reports.filter(r => {
        const created = new Date(r.createdAt)
        return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear()
      }).length
      
      setStats({ total: reports.length, thisMonth })
    } catch (err) {
      console.error(err)
      addToast('Failed to load your reports', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMyReports()
  }, [])

  const handleLogout = () => {
    logout()
    addToast('Logged out successfully 👋', 'info')
    nav('/login')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-pink-50">
      <Navbar />
      
      <div className="max-w-5xl mx-auto p-4 md:p-6">
        {/* Hero Profile Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-2xl shadow-2xl p-8 mb-8 text-white relative overflow-hidden"
        >
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-6 mb-6">
              <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center text-5xl backdrop-blur-sm border-4 border-white/30">
                👤
              </div>
              <div>
                <h1 className="text-4xl font-bold mb-2">{user?.name || 'Traveler'}</h1>
                <p className="text-white/90 text-lg">{user?.email}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="bg-white/20 backdrop-blur-md rounded-xl p-4 border border-white/30">
                <div className="text-3xl font-bold">{stats.total}</div>
                <div className="text-white/90">Total Reports</div>
              </div>
              <div className="bg-white/20 backdrop-blur-md rounded-xl p-4 border border-white/30">
                <div className="text-3xl font-bold">{stats.thisMonth}</div>
                <div className="text-white/90">This Month</div>
              </div>
              <div className="bg-white/20 backdrop-blur-md rounded-xl p-4 border border-white/30 col-span-2 md:col-span-1">
                <div className="text-3xl">🏆</div>
                <div className="text-white/90">Road Guardian</div>
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              className="mt-6 px-6 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/30 rounded-lg transition"
            >
              🚪 Logout
            </button>
          </div>
        </motion.div>

        {/* My Reports Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-3xl font-bold mb-6 text-gray-800 flex items-center gap-3">
            <span className="text-4xl">📍</span>
            My Road Reports
          </h2>
          
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <LoadingSpinner size="lg" />
            </div>
          ) : myReports.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-lg p-12 text-center"
            >
              <div className="text-7xl mb-4">🛣️</div>
              <h3 className="text-2xl font-semibold text-gray-700 mb-2">No Reports Yet</h3>
              <p className="text-gray-500 mb-6">Start helping fellow travelers by reporting road conditions!</p>
              <button
                onClick={() => nav('/')}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition shadow-lg"
              >
                Create Your First Report
              </button>
            </motion.div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {myReports.map((report, index) => (
                  <motion.div
                    key={report._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <ReportCard report={report} onDelete={loadMyReports} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
