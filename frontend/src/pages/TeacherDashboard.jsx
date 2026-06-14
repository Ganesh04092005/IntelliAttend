import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { sessionsAPI, attendanceAPI } from '../api/axios'
import QRDisplay from '../components/QRDisplay'
import VerificationTable from '../components/VerificationTable'
import { HiOutlinePlay, HiOutlineStop, HiOutlineQueueList } from 'react-icons/hi2'

export default function TeacherDashboard() {
  const { user } = useAuth()
  const [activeSession, setActiveSession] = useState(null)
  const [verifyOpen, setVerifyOpen] = useState(false)
  const [queue, setQueue] = useState([])
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [loadingSession, setLoadingSession] = useState(true)
  const timerRef = useRef(null)

  useEffect(() => {
    fetchActiveSession()
    return () => clearInterval(timerRef.current)
  }, [])

  const fetchActiveSession = async () => {
    try {
      const res = await sessionsAPI.active()
      setActiveSession(res.data.session)
      fetchVerificationQueue(res.data.session._id)
      fetchAttendanceRecords()
    } catch {
      setActiveSession(null)
    } finally {
      setLoadingSession(false)
    }
  }

  const fetchVerificationQueue = async (sessionId) => {
    try {
      const res = await attendanceAPI.verificationCandidates(sessionId)
      const raw = res.data.students || []
      const mapped = raw.map(r => ({
        id: r._id,
        student: r.studentId?.name || 'Unknown',
        rollNumber: r.studentId?.rollNumber || 'N/A',
        reason: r.riskScore >= 50 ? 'Network mismatch detected' : 'QR version mismatch',
        riskScore: r.riskScore,
        time: new Date(r.scanTime || r.createdAt).toLocaleTimeString(),
        attendanceRecordId: r._id,
      }))
      setQueue(mapped)
    } catch {}
  }

  const fetchAttendanceRecords = async () => {
    try {
      const res = await attendanceAPI.list()
      setAttendanceRecords(res.data.records || [])
    } catch {}
  }

  const handleStartSession = async () => {
    // Without a subject picker UI, we can't start a session without data
    alert('Please use the Attendance Sessions page to start a new session.')
  }

  const handleEndSession = async () => {
    if (!activeSession) return
    try {
      await sessionsAPI.end(activeSession._id)
      setActiveSession(null)
      setQueue([])
    } catch (err) {
      console.error(err)
    }
  }

  const handleApprove = async (id) => {
    const item = queue.find(x => x.id === id)
    if (!item) return
    try {
      await attendanceAPI.verify(item.attendanceRecordId, 'verified')
      setQueue(q => q.filter(x => x.id !== id))
    } catch (err) {
      console.error(err)
    }
  }

  const handleReject = async (id) => {
    const item = queue.find(x => x.id === id)
    if (!item) return
    try {
      await attendanceAPI.verify(item.attendanceRecordId, 'failed')
      setQueue(q => q.filter(x => x.id !== id))
    } catch (err) {
      console.error(err)
    }
  }

  const sessionRecords = activeSession
    ? attendanceRecords.filter(r => r.sessionId?._id === activeSession._id || r.sessionId === activeSession._id)
    : []

  const present = sessionRecords.filter(r => r.attendanceStatus === 'present' || r.attendanceStatus === 'temporary').length
  const absent = sessionRecords.filter(r => r.attendanceStatus === 'absent').length
  const total = sessionRecords.length

  const stats = { present, absent, verification: queue.length, total }

  const sessionLabel = activeSession
    ? `${activeSession.subjectId?.subjectName || 'Session'} · ${activeSession.teacherId?.name || user?.name || ''}`
    : ''

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Teacher Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">{user?.name || 'Teacher'}{activeSession ? ` · ${activeSession.subjectId?.subjectName || ''} · Active Session` : ''}</p>
        </div>
        <div className="flex items-center gap-2">
          {activeSession ? (
            <button onClick={handleEndSession} className="btn-danger">
              <HiOutlineStop size={15} /> End Session
            </button>
          ) : (
            <button onClick={handleStartSession} className="btn-primary">
              <HiOutlinePlay size={15} /> Start Session
            </button>
          )}
          {activeSession && (
            <button onClick={() => setVerifyOpen(!verifyOpen)} className="btn-secondary relative">
              <HiOutlineQueueList size={15} />
              Open Verification
              {queue.length > 0 && <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white font-bold flex items-center justify-center">{queue.length}</span>}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800">Dynamic QR Code</h3>
            {activeSession && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
            )}
          </div>
          <QRDisplay sessionId={activeSession?._id} active={!!activeSession} />
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="card">
            <h3 className="font-semibold text-slate-800 mb-4">Live Attendance</h3>
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: 'Total', value: stats.total, color: 'bg-slate-100 text-slate-700', border: 'border-slate-200' },
                { label: 'Present', value: stats.present, color: 'bg-emerald-50 text-emerald-700', border: 'border-emerald-200' },
                { label: 'Absent', value: stats.absent, color: 'bg-red-50 text-red-700', border: 'border-red-200' },
                { label: 'Pending', value: stats.verification, color: 'bg-amber-50 text-amber-700', border: 'border-amber-200' },
              ].map(s => (
                <div key={s.label} className={`rounded-xl border ${s.border} ${s.color} p-3 text-center`}>
                  <p className="text-2xl font-display font-bold">{s.value}</p>
                  <p className="text-xs font-medium mt-0.5 opacity-70">{s.label}</p>
                </div>
              ))}
            </div>
            {activeSession && total > 0 && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                  <span>Attendance Rate</span>
                  <span className="font-bold text-slate-700">{Math.round(present / total * 100)}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${Math.round(present / total * 100)}%` }} />
                </div>
              </div>
            )}
          </div>

          {activeSession && (
            <div className="card border-l-4 border-l-primary-600">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-primary-600">
                  <HiOutlineQueueList size={20} />
                </div>
                <div>
                  <p className="font-semibold text-slate-800">Session Active</p>
                  <p className="text-xs text-slate-400">{sessionLabel}</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-xs text-slate-400">Status</p>
                  <p className="font-mono font-bold text-emerald-600 text-sm">LIVE</p>
                </div>
              </div>
            </div>
          )}

          {!loadingSession && !activeSession && (
            <div className="card border-l-4 border-l-slate-300">
              <p className="text-slate-500 text-sm">No active session. Start a session from the Attendance Sessions page.</p>
            </div>
          )}
        </div>
      </div>

      {(activeSession || verifyOpen) && (
        <div className="card animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-slate-800">Verification Queue</h3>
              {queue.length > 0 && <span className="bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold px-2 py-0.5 rounded-full">{queue.length} pending</span>}
            </div>
          </div>
          <VerificationTable data={queue} onApprove={handleApprove} onReject={handleReject} />
        </div>
      )}
    </div>
  )
}
