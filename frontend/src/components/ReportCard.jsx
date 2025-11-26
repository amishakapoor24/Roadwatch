import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { motion } from 'framer-motion'
import LoadingSpinner from './LoadingSpinner'

export default function ReportCard({ report, onDelete }){
  const { authFetch, user } = useAuth()
  const { addToast } = useToast()
  const [deleting, setDeleting] = useState(false)

  const remove = async () => {
    if (!confirm('Delete this report?')) return
    setDeleting(true)
    try{
      const res = await authFetch(`/report/${report._id}`, { method: 'DELETE' })
      if (res.ok) {
        addToast('Report deleted', 'success')
        onDelete()
      } else {
        addToast('Error deleting report', 'error')
      }
    }catch(err){
      console.error(err)
      addToast('Error deleting report', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const routeDisplay = report.from && report.to 
    ? `${report.from} → ${report.to}`
    : report.route || 'Unknown route'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow overflow-hidden border-2 border-blue-100"
    >
      {report.imageUrl && (
        <div className="relative h-48 overflow-hidden">
          <img 
            src={report.imageUrl} 
            alt="Report" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
        </div>
      )}
      
      <div className="p-5">
        {/* Route Badge */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-2xl">🛣️</span>
          <div className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-lg font-semibold text-sm md:text-base">
            {routeDisplay}
          </div>
        </div>

        {/* Condition */}
        <div className="mb-4">
          <div className="flex items-start gap-2">
            <span className="text-xl mt-1">📝</span>
            <p className="text-gray-700 leading-relaxed flex-1">{report.condition}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="text-lg">👤</span>
            <div>
              <div className="font-medium text-gray-800">{report.postedBy?.name}</div>
              <div className="text-xs text-gray-500">{timeAgo(report.createdAt)}</div>
            </div>
          </div>
          
          {user?.email === report.postedBy?.email && (
            <button
              onClick={remove}
              disabled={deleting}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition disabled:opacity-50 flex items-center gap-2 text-sm font-medium"
            >
              {deleting ? (
                <>
                  <LoadingSpinner size="sm" className="border-white border-t-transparent" />
                  Deleting...
                </>
              ) : (
                <>
                  <span>🗑️</span>
                  Delete
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function timeAgo(date){
  if (!date) return ''
  const then = new Date(date)
  const now = new Date()
  const s = Math.floor((now - then) / 1000)
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s/60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m/60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h/24)
  if (d < 30) return `${d}d ago`
  const mo = Math.floor(d/30)
  if (mo < 12) return `${mo}mo ago`
  const y = Math.floor(mo/12)
  return `${y}y ago`
}
