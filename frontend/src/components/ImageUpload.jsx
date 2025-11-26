import React, { useState } from 'react'
import { motion } from 'framer-motion'

export default function ImageUpload({ onImageSelect, preview, onClearPreview }) {
  const [dragActive, setDragActive] = useState(false)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleChange = (e) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleFile = (file) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be less than 5MB')
      return
    }
    const reader = new FileReader()
    reader.onloadend = () => {
      onImageSelect(reader.result)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div>
      {preview ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative"
        >
          <img src={preview} alt="Preview" className="w-full h-48 object-cover rounded" />
          <button
            type="button"
            onClick={onClearPreview}
            className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
          >
            ✕
          </button>
        </motion.div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded p-6 text-center transition-colors ${
            dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
          }`}
        >
          <input
            type="file"
            id="image-upload"
            accept="image/*"
            onChange={handleChange}
            className="hidden"
          />
          <label htmlFor="image-upload" className="cursor-pointer">
            <div className="text-gray-600">
              <p className="mb-2">📷 Click to upload or drag & drop</p>
              <p className="text-sm text-gray-500">PNG, JPG up to 5MB</p>
            </div>
          </label>
        </div>
      )}
    </div>
  )
}
