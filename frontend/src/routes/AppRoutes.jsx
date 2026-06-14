import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../layouts/DashboardLayout'

import Login from '../pages/Login'
import AdminDashboard from '../pages/AdminDashboard'
import TeacherDashboard from '../pages/TeacherDashboard'
import StudentDashboard from '../pages/StudentDashboard'
import StudentsPage from '../pages/StudentsPage'
import TeachersPage from '../pages/TeachersPage'
import SubjectsPage from '../pages/SubjectsPage'
import PenaltiesPage from '../pages/PenaltiesPage'
import AttendanceSessionsPage from '../pages/AttendanceSessionsPage'
import AIWatchlistPage from '../pages/AIWatchlistPage'
import RiskProfilePage from '../pages/RiskProfilePage'

function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user?.role)) return <Navigate to={`/${user?.role}`} replace />
  return children
}

function RoleRedirect() {
  const { isAuthenticated, user } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <Navigate to={`/${user?.role}`} replace />
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<RoleRedirect />} />

      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        {/* Admin routes */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/students" element={<ProtectedRoute roles={['admin']}><StudentsPage /></ProtectedRoute>} />
        <Route path="/teachers" element={<ProtectedRoute roles={['admin']}><TeachersPage /></ProtectedRoute>} />
        <Route path="/subjects" element={<ProtectedRoute roles={['admin']}><SubjectsPage /></ProtectedRoute>} />
        <Route path="/watchlist" element={<ProtectedRoute roles={['admin']}><AIWatchlistPage /></ProtectedRoute>} />
        <Route path="/penalties" element={<ProtectedRoute roles={['admin']}><PenaltiesPage /></ProtectedRoute>} />

        {/* Shared routes */}
        <Route path="/sessions" element={<ProtectedRoute roles={['admin', 'teacher']}><AttendanceSessionsPage /></ProtectedRoute>} />
        <Route path="/risk-profile/:id" element={<ProtectedRoute roles={['admin', 'teacher']}><RiskProfilePage /></ProtectedRoute>} />

        {/* Teacher routes */}
        <Route path="/teacher" element={<ProtectedRoute roles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />

        {/* Student routes */}
        <Route path="/student" element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
