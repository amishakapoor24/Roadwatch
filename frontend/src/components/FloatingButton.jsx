import React from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function FloatingButton({ onClick }){
  const { user } = useAuth()
  const nav = useNavigate()

  const handle = () => {
    if (!user) return nav('/login')
    onClick()
  }

  return (
    <motion.button
      onClick={handle}
      aria-label="Add report"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="fixed right-6 bottom-6 w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg text-2xl hover:shadow-xl transition-shadow"
    >
      +
    </motion.button>
  )
}
