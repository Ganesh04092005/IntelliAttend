import { useState, useEffect } from 'react'
import { sessionsAPI } from '../api/axios'
import SessionCard from '../components/SessionCard'
import { HiOutlineCalendarDays, HiOutlinePlus } from 'react-icons/hi2'
import { getStatusConfig, formatTime } from '../utils/risk'

export default function AttendanceSessionsPage() {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSessions()
  }, [])

  const fetchSessions = async () => {
    try {
      const res = await sessionsAPI.list()
      setSessions(res.data.sessions || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleEnd = async (id) => {
    try {
      await sessionsAPI.end(id)
      await fetchSessions()
    } catch (err) {
      console.error(err)
    }
  }

  // Map backend session to the shape SessionCard expects
  const mapSession = (s) => ({
    id: s._id,
    subject: s.subjectId?.subjectName || 'Unknown Subject',
    code: s.subjectId?.subjectCode || '',
    faculty: s.teacherId?.name || 'Unknown',
    startTime: s.sessionStartTime,
    endTime: s.sessionEndTime,
    status: s.status,
    totalStudents: s.totalStudents,
    present: s.totalPresent,
    attendancePct: s.totalStudents > 0 ? Math.round((s.totalPresent / s.totalStudents) * 100) : 0,
  })

  const activeSessions = sessions.filter(s => s.status === 'active').map(mapSession)
  const allSessions = sessions.map(mapSession)

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Attendance Sessions</h1>
          <p className="text-slate-500 text-sm mt-1">All sessions across subjects and departments</p>
        </div>
        <button className="btn-primary">
          <HiOutlinePlus size={15} /> New Session
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-slate-400 text-sm">Loading sessions…</div>
      ) : (
        <>
          {activeSessions.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Active Now</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeSessions.map(s => <SessionCard key={s.id} session={s} onEnd={handleEnd} />)}
              </div>
            </div>
          )}

          <div className="card">
            <h3 className="font-semibold text-slate-800 mb-4">All Sessions</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="table-th">Subject</th>
                    <th className="table-th">Faculty</th>
                    <th className="table-th">Start Time</th>
                    <th className="table-th">End Time</th>
                    <th className="table-th">Status</th>
                    <th className="table-th text-center">Attendance %</th>
                    <th className="table-th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {allSessions.map(s => {
                    const sc = getStatusConfig(s.status)
                    return (
                      <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="table-td">
                          <p className="font-medium text-slate-800">{s.subject}</p>
                          <p className="text-xs text-slate-400">{s.code}</p>
                        </td>
                        <td className="table-td text-slate-600 text-sm">{s.faculty}</td>
                        <td className="table-td text-xs text-slate-500">{formatTime(s.startTime)}</td>
                        <td className="table-td text-xs text-slate-500">{s.endTime ? formatTime(s.endTime) : '—'}</td>
                        <td className="table-td">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${sc.bg} ${sc.color}`}>{sc.label}</span>
                        </td>
                        <td className="table-td text-center">
                          <span className={`font-bold font-mono text-sm ${s.attendancePct >= 75 ? 'text-emerald-600' : s.attendancePct >= 60 ? 'text-amber-600' : 'text-red-600'}`}>{s.attendancePct}%</span>
                        </td>
                        <td className="table-td text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button className="text-xs text-primary-600 hover:underline font-medium">View</button>
                            {s.status === 'active' && (
                              <button onClick={() => handleEnd(s.id)} className="text-xs text-red-500 hover:underline font-medium">End</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {allSessions.length === 0 && (
                    <tr>
                      <td colSpan={7} className="table-td text-center text-slate-400 py-8">No sessions found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
