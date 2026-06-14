import { useState, useEffect, useRef } from 'react'
import { sessionsAPI } from '../api/axios'
import { HiOutlineQrCode, HiOutlineArrowPath } from 'react-icons/hi2'

// Generate a deterministic QR-like pattern from sessionId + version
function buildQRPattern(seed) {
  const hash = [...String(seed)].reduce((acc, c) => acc * 31 + c.charCodeAt(0), 7)
  const rng = (n) => {
    let x = Math.sin(hash + n) * 10000
    return x - Math.floor(x)
  }
  const cells = []
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 7; col++) {
      if (rng(row * 7 + col) > 0.48) cells.push({ x: 35 + col * 5, y: 35 + row * 5 })
    }
  }
  return cells
}

export default function QRDisplay({ sessionId, active = false }) {
  const [qrData, setQrData] = useState(null)
  const [timeLeft, setTimeLeft] = useState(60)
  const [refreshing, setRefreshing] = useState(false)
  const intervalRef = useRef(null)

  const fetchQr = async () => {
    if (!sessionId || !active) return
    try {
      const res = await sessionsAPI.qr(sessionId)
      setQrData(res.data)
      setTimeLeft(60)
    } catch {
      // session QR window may be closed
      setQrData(null)
    }
  }

  useEffect(() => {
    if (!active || !sessionId) return
    fetchQr()
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { fetchQr(); return 60 }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [active, sessionId])

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchQr()
    setTimeout(() => setRefreshing(false), 400)
  }

  const pct = (timeLeft / 60) * 100
  const circumference = 2 * Math.PI * 20
  const offset = circumference - (pct / 100) * circumference

  const qrSeed = qrData ? `${qrData.sessionId}-${qrData.qrVersion}` : 'inactive'
  const qrCells = buildQRPattern(qrSeed)

  if (!active) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-slate-400">
        <HiOutlineQrCode size={48} className="mb-3 text-slate-300" />
        <p className="text-sm font-medium">Start a session to generate QR</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative">
        <div className={`w-52 h-52 bg-white rounded-2xl border-2 border-slate-200 flex items-center justify-center p-4 transition-all duration-300 ${refreshing ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Corner squares */}
            <rect x="5" y="5" width="25" height="25" fill="none" stroke="#0F172A" strokeWidth="3" rx="2"/>
            <rect x="10" y="10" width="15" height="15" fill="#0F172A" rx="1"/>
            <rect x="70" y="5" width="25" height="25" fill="none" stroke="#0F172A" strokeWidth="3" rx="2"/>
            <rect x="75" y="10" width="15" height="15" fill="#0F172A" rx="1"/>
            <rect x="5" y="70" width="25" height="25" fill="none" stroke="#0F172A" strokeWidth="3" rx="2"/>
            <rect x="10" y="75" width="15" height="15" fill="#0F172A" rx="1"/>
            {/* Dynamic data cells from QR version */}
            {qrCells.map((cell, i) => (
              <rect key={i} x={cell.x} y={cell.y} width="4" height="4" fill="#0F172A" rx="0.5"/>
            ))}
            {/* Center logo */}
            <rect x="42" y="42" width="16" height="16" fill="#2563EB" rx="3"/>
            <text x="50" y="53" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">IA</text>
            {/* QR version indicator */}
            {qrData && (
              <text x="50" y="97" textAnchor="middle" fill="#94a3b8" fontSize="4">v{qrData.qrVersion}</text>
            )}
          </svg>
        </div>
        {!refreshing && (
          <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
            <div className="h-0.5 bg-gradient-to-r from-transparent via-primary-600 to-transparent w-full" style={{ animation: 'scan 2s ease-in-out infinite' }} />
          </div>
        )}
      </div>

      {qrData && (
        <div className="text-center">
          <p className="text-xs text-slate-400">Session ID</p>
          <p className="font-mono text-xs text-slate-600 truncate max-w-[200px]">{qrData.sessionId}</p>
          <p className="text-xs text-primary-600 font-semibold mt-0.5">QR Version {qrData.qrVersion}</p>
        </div>
      )}

      {!qrData && active && (
        <div className="text-center text-xs text-amber-600 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg">
          Attendance window may be closed or not yet open
        </div>
      )}

      <div className="flex items-center gap-4">
        <div className="relative w-12 h-12">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 50 50">
            <circle cx="25" cy="25" r="20" fill="none" stroke="#F1F5F9" strokeWidth="4" />
            <circle cx="25" cy="25" r="20" fill="none" stroke={timeLeft > 20 ? '#10B981' : '#EF4444'} strokeWidth="4"
              strokeDasharray={circumference} strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 1s linear' }} strokeLinecap="round" />
          </svg>
          <span className={`absolute inset-0 flex items-center justify-center text-xs font-bold font-mono ${timeLeft > 20 ? 'text-emerald-600' : 'text-red-500'}`}>{timeLeft}</span>
        </div>
        <div>
          <p className="text-sm font-medium text-slate-700">Auto-refreshing</p>
          <p className="text-xs text-slate-400">QR rotates every 60 seconds</p>
        </div>
        <button onClick={handleRefresh} className="btn-secondary ml-2">
          <HiOutlineArrowPath size={14} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <style>{`@keyframes scan { 0%,100% { transform: translateY(0) } 50% { transform: translateY(200px) } }`}</style>
    </div>
  )
}
