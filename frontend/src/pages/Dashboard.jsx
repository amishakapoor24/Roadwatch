import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../components/Navbar'
import FloatingButton from '../components/FloatingButton'
import ReportModal from '../components/ReportModal'
import ReportCard from '../components/ReportCard'
import SearchBar from '../components/SearchBar'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Dashboard(){
  const { authFetch, user } = useAuth()
  const { addToast } = useToast()
  const [reports, setReports] = useState([])
  const [allReports, setAllReports] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try{
      const res = await authFetch('/reports')
      const data = await res.json()
      setReports(data.reports || [])
      setAllReports(data.reports || [])
    }catch(err){
      console.error(err)
      addToast('Failed to load reports', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(()=>{ load() }, [])

  const handleRouteSelect = (route) => {
    const filtered = allReports.filter(r => r.route === route || `${r.from} → ${r.to}` === route)
    setReports(filtered)
    addToast(`Filtered to: ${route}`, 'info')
  }

  const clearFilter = () => {
    setReports(allReports)
    addToast('Filter cleared', 'info')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50">
      <Navbar />
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full -ml-48 -mt-48"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mb-48"></div>
        
        <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-4">
              🗺️ Welcome to RoadWatch
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8">
              Your travel companion for safe journeys
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm md:text-base">
              <div className="bg-white/20 backdrop-blur-md px-6 py-3 rounded-full border border-white/30">
                🚗 Real-time road reports
              </div>
              <div className="bg-white/20 backdrop-blur-md px-6 py-3 rounded-full border border-white/30">
                👥 Community-driven
              </div>
              <div className="bg-white/20 backdrop-blur-md px-6 py-3 rounded-full border border-white/30">
                📍 Travel safe & informed
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <SearchBar onSelect={handleRouteSelect} />
      
      <div className="max-w-6xl mx-auto p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center gap-3">
            <span className="text-4xl">📍</span>
            Road Reports
          </h2>
          {reports.length !== allReports.length && (
            <button
              onClick={clearFilter}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition shadow-lg text-sm md:text-base"
            >
              Show all ({allReports.length})
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <LoadingSpinner size="lg" />
          </div>
        ) : reports.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl p-12 text-center border-2 border-blue-200"
          >
            <div className="text-7xl mb-4">�️</div>
            <h3 className="text-2xl font-semibold text-gray-700 mb-2">No reports yet</h3>
            <p className="text-gray-500 mb-6">Be the first to report road conditions!</p>
            <button
              onClick={() => setOpen(true)}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition shadow-lg"
            >
              Create First Report
            </button>
          </motion.div>
        ) : (
          <motion.div layout className="grid md:grid-cols-2 gap-4">
            <AnimatePresence>
              {reports.map((r, index) => (
                <motion.div
                  key={r._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <ReportCard report={r} onDelete={load} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <FloatingButton onClick={() => setOpen(true)} />
      <ReportModal open={open} onClose={()=>{ setOpen(false); load(); }} user={user} />
    </div>
  )
}
