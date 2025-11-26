import React, { useEffect, useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'

export default function SearchBar({ onSelect }){
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api'
  const [q, setQ] = useState('')
  const [routes, setRoutes] = useState([])
  const [filtered, setFiltered] = useState([])
  const [active, setActive] = useState(-1)
  const inputRef = useRef(null)

  useEffect(()=>{
    fetch(`${API_BASE}/routes`).then(r=>r.json()).then(d=>setRoutes(d.routes||[])).catch(()=>setRoutes([]))
  },[])

  useEffect(()=>{
    if (!q) return setFiltered([])
    const term = q.toLowerCase()
    setFiltered(routes.filter(r=>r.toLowerCase().includes(term)).slice(0,6))
  },[q, routes])

  const onKeyDown = (e) => {
    if (!filtered.length) return
    if (e.key === 'ArrowDown'){
      e.preventDefault()
      setActive((a)=> Math.min(a+1, filtered.length-1))
    }else if (e.key === 'ArrowUp'){
      e.preventDefault()
      setActive((a)=> Math.max(a-1, 0))
    }else if (e.key === 'Enter'){
      if (active >= 0){
        e.preventDefault()
        const sel = filtered[active]
        onSelect(sel)
        setQ('')
        setFiltered([])
        setActive(-1)
      }
    }else if (e.key === 'Escape'){
      setFiltered([])
      setActive(-1)
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="relative">
        <input
          value={q}
          onChange={e=>setQ(e.target.value)}
          placeholder="Search routes or type to see suggestions..."
          className="w-full p-3 rounded shadow"
        />
        {filtered.length > 0 && (
          <ul className="absolute left-0 right-0 bg-white shadow rounded mt-1 max-h-48 overflow-auto z-20">
            {filtered.map((r, idx)=> (
              <li
                key={r}
                className={`p-2 cursor-pointer ${idx === active ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
                onMouseEnter={()=>setActive(idx)}
                onMouseLeave={()=>setActive(-1)}
                onClick={()=>{ onSelect(r); setQ(''); setFiltered([]); setActive(-1) }}
              >{r}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
