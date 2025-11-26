import React from 'react'
import { useAuth } from '../context/AuthContext'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function Navbar(){
  const { user } = useAuth()
  const location = useLocation()
  
  const isActive = (path) => location.pathname === path
  
  return (
    <nav className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-lg">
      <div className="max-w-6xl mx-auto flex items-center justify-between p-4">
        <Link to="/" className="flex items-center gap-3 hover:scale-105 transition-transform">
          <motion.div
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-2xl backdrop-blur-sm border-2 border-white/30"
          >
            🗺️
          </motion.div>
          <div className="font-bold text-2xl tracking-wide">RoadWatch</div>
        </Link>
        
        <div className="flex items-center gap-6">
          <Link 
            to="/" 
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
              isActive('/') ? 'bg-white/30 font-semibold' : 'hover:bg-white/20'
            }`}
          >
            <span className="text-xl">🏠</span>
            <span className="hidden md:inline">Home</span>
          </Link>
          
          <Link 
            to="/profile" 
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
              isActive('/profile') ? 'bg-white/30 font-semibold' : 'hover:bg-white/20'
            }`}
          >
            <span className="text-xl">👤</span>
            <span className="hidden md:inline">Profile</span>
          </Link>
          
          <div className="hidden sm:flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg backdrop-blur-sm">
            <span className="text-lg">👋</span>
            <span className="font-medium">{user?.name?.split(' ')[0] || 'Traveler'}</span>
          </div>
        </div>
      </div>
    </nav>
  )
}
