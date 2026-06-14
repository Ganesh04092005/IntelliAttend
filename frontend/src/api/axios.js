import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('intelliattend_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auth
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
}

// Students
export const studentsAPI = {
  list: () => api.get('/students'),
  create: (data) => api.post('/students', data),
}

// Teachers
export const teachersAPI = {
  list: () => api.get('/teachers'),
  create: (data) => api.post('/teachers', data),
}

// Subjects
export const subjectsAPI = {
  list: () => api.get('/subjects'),
  create: (data) => api.post('/subjects', data),
}

// Attendance Sessions
export const sessionsAPI = {
  list: () => api.get('/attendance-sessions'),
  active: () => api.get('/attendance-sessions/active'),
  start: (data) => api.post('/attendance-sessions/start', data),
  end: (id) => api.post(`/attendance-sessions/end/${id}`),
  qr: (id) => api.get(`/attendance-sessions/qr/${id}`),
}

// Attendance Records
export const attendanceAPI = {
  list: () => api.get('/attendance-records'),
  mark: (data) => api.post('/attendance-records/mark', data),
  verificationCandidates: (sessionId) => api.get(`/attendance-records/verification/${sessionId}`),
  verify: (attendanceRecordId, status) => api.post(`/attendance-records/verify/${attendanceRecordId}`, { status }),
}

// Penalties
export const penaltiesAPI = {
  list: () => api.get('/penalties'),
  revoke: (id) => api.post(`/penalties/revoke/${id}`),
}

// AI Risk Profiles
export const riskAPI = {
  profile: (studentId) => api.get(`/ai-risk-profile/${studentId}`),
}

// Departments
export const departmentsAPI = {
  list: () => api.get('/departments'),
  create: (data) => api.post('/departments', data),
}

// Sections
export const sectionsAPI = {
  list: () => api.get('/sections'),
  create: (data) => api.post('/sections', data),
}

export default api
