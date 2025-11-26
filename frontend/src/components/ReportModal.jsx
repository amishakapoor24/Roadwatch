import React, { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { motion, AnimatePresence } from 'framer-motion'
import ImageUpload from './ImageUpload'
import LoadingSpinner from './LoadingSpinner'

export default function ReportModal({ open, onClose, user }){
  const { authFetch } = useAuth()
  const { addToast } = useToast()
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api'
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [condition, setCondition] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [cities, setCities] = useState([])
  const [fromSuggestions, setFromSuggestions] = useState([])
  const [toSuggestions, setToSuggestions] = useState([])
  const [activeFrom, setActiveFrom] = useState(-1)
  const [activeTo, setActiveTo] = useState(-1)
  const [loading, setLoading] = useState(false)
  const fromRef = useRef(null)
  const toRef = useRef(null)

  useEffect(()=>{
    fetch(`${API_BASE}/routes`).then(r=>r.json()).then(d=>{
      const routes = d.routes || []
      // Extract unique cities from routes
      const citySet = new Set()
      routes.forEach(route => {
        const parts = route.split('→').map(p => p.trim())
        parts.forEach(city => citySet.add(city))
      })
      setCities(Array.from(citySet))
    }).catch(()=>setCities([]))
  },[])

  useEffect(() => {
    if (from) {
      const filtered = cities.filter(c => c.toLowerCase().includes(from.toLowerCase())).slice(0,6)
      setFromSuggestions(filtered)
    } else {
      setFromSuggestions([])
    }
  }, [from, cities])

  useEffect(() => {
    if (to) {
      const filtered = cities.filter(c => c.toLowerCase().includes(to.toLowerCase())).slice(0,6)
      setToSuggestions(filtered)
    } else {
      setToSuggestions([])
    }
  }, [to, cities])

  const handleFromKeyDown = (e) => {
    if (!fromSuggestions.length) return
    if (e.key === 'ArrowDown'){
      e.preventDefault(); setActiveFrom(a=> Math.min(a+1, fromSuggestions.length-1))
    }else if (e.key === 'ArrowUp'){
      e.preventDefault(); setActiveFrom(a=> Math.max(a-1, 0))
    }else if (e.key === 'Enter'){
      if (activeFrom >= 0){ e.preventDefault(); setFrom(fromSuggestions[activeFrom]); setActiveFrom(-1); setFromSuggestions([]) }
    }else if (e.key === 'Escape'){
      setActiveFrom(-1); setFromSuggestions([])
    }
  }

  const handleToKeyDown = (e) => {
    if (!toSuggestions.length) return
    if (e.key === 'ArrowDown'){
      e.preventDefault(); setActiveTo(a=> Math.min(a+1, toSuggestions.length-1))
    }else if (e.key === 'ArrowUp'){
      e.preventDefault(); setActiveTo(a=> Math.max(a-1, 0))
    }else if (e.key === 'Enter'){
      if (activeTo >= 0){ e.preventDefault(); setTo(toSuggestions[activeTo]); setActiveTo(-1); setToSuggestions([]) }
    }else if (e.key === 'Escape'){
      setActiveTo(-1); setToSuggestions([])
    }
  }

  if (!open) return null

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try{
      const res = await authFetch('/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to, condition, imageUrl })
      })
      if (res.ok) {
        addToast('Report created successfully! 📍', 'success')
        onClose()
        setFrom('')
        setTo('')
        setCondition('')
        setImageUrl('')
      } else {
        addToast('Failed to create report', 'error')
      }
    }catch(err){
      console.error(err)
      addToast('Error creating report', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-40 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-lg bg-gradient-to-br from-white to-blue-50 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto border-2 border-blue-200"
          >
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-2xl">
              <h3 className="text-2xl font-bold flex items-center gap-3">
                <span className="text-3xl">🚗</span>
                Report Road Condition
              </h3>
              <p className="text-blue-100 text-sm mt-1">Help fellow travelers stay informed!</p>
            </div>
            
            <form onSubmit={submit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <span className="text-lg">📍</span>
                    From
                  </label>
                  <input
                    ref={fromRef}
                    onKeyDown={handleFromKeyDown}
                    required
                    placeholder="Starting city"
                    value={from}
                    onChange={e=>{ setFrom(e.target.value); setActiveFrom(-1) }}
                    className="w-full p-3 border-2 border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                    disabled={loading}
                  />
                  {fromSuggestions.length > 0 && (
                    <ul className="absolute left-0 right-0 mt-1 max-h-40 overflow-auto border-2 border-blue-200 rounded-lg bg-white shadow-lg z-50">
                      {fromSuggestions.map((s, idx)=> (
                        <li
                          key={s}
                          className={`p-3 cursor-pointer transition ${idx === activeFrom ? 'bg-blue-100 font-medium' : 'hover:bg-blue-50'}`}
                          onMouseEnter={()=>setActiveFrom(idx)}
                          onMouseLeave={()=>setActiveFrom(-1)}
                          onClick={()=>{ setFrom(s); setFromSuggestions([]); setActiveFrom(-1) }}
                        >{s}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="relative">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <span className="text-lg">🎯</span>
                    To
                  </label>
                  <input
                    ref={toRef}
                    onKeyDown={handleToKeyDown}
                    required
                    placeholder="Destination city"
                    value={to}
                    onChange={e=>{ setTo(e.target.value); setActiveTo(-1) }}
                    className="w-full p-3 border-2 border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                    disabled={loading}
                  />
                  {toSuggestions.length > 0 && (
                    <ul className="absolute left-0 right-0 mt-1 max-h-40 overflow-auto border-2 border-blue-200 rounded-lg bg-white shadow-lg z-50">
                      {toSuggestions.map((s, idx)=> (
                        <li
                          key={s}
                          className={`p-3 cursor-pointer transition ${idx === activeTo ? 'bg-blue-100 font-medium' : 'hover:bg-blue-50'}`}
                          onMouseEnter={()=>setActiveTo(idx)}
                          onMouseLeave={()=>setActiveTo(-1)}
                          onClick={()=>{ setTo(s); setToSuggestions([]); setActiveTo(-1) }}
                        >{s}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <span className="text-lg">📝</span>
                  Road Condition
                </label>
                <textarea
                  required
                  placeholder="Describe the road condition (potholes, traffic, construction, etc.)"
                  value={condition}
                  onChange={e=>setCondition(e.target.value)}
                  className="w-full p-3 border-2 border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  rows={4}
                  disabled={loading}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-2">
                  <span className="text-lg">📷</span>
                  Photo (optional)
                </label>
                <ImageUpload
                  onImageSelect={setImageUrl}
                  preview={imageUrl}
                  onClearPreview={() => setImageUrl('')}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  disabled={loading}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-semibold shadow-lg"
                >
                  {loading && <LoadingSpinner size="sm" className="border-white border-t-transparent" />}
                  {loading ? 'Submitting...' : '✅ Submit Report'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 bg-gray-200 hover:bg-gray-300 rounded-lg transition font-semibold"
                  disabled={loading}
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
