import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './routes/ProtectedRoute'
import AdminRoute from './routes/AdminRoute'
import AppLayout from './components/layout/AppLayout'

import Landing from './pages/Landing'
import Register from './pages/auth/Register'
import VerifyEmail from './pages/auth/VerifyEmail'
import Login from './pages/auth/Login'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import Dashboard from './pages/Dashboard'
import MyResumes from './pages/resume/MyResumes'
import ResumeEditor from './pages/resume/ResumeEditor'
import Analyzer from './pages/Analyzer'
import JobMatch from './pages/JobMatch'
import InterviewSetup from './pages/interview/InterviewSetup'
import InterviewRoom from './pages/interview/InterviewRoom'
import InterviewResult from './pages/interview/InterviewResult'
import AdminDashboard from './pages/admin/AdminDashboard'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      {/* public */}
      <Route path="/" element={<Landing />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* only for logged-in users */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/resumes" element={<MyResumes />} />
          <Route path="/resumes/:id/edit" element={<ResumeEditor />} />
          <Route path="/analyzer" element={<Analyzer />} />
          <Route path="/job-match" element={<JobMatch />} />
          <Route path="/interview/new" element={<InterviewSetup />} />
          <Route path="/interview/:id" element={<InterviewRoom />} />
          <Route path="/interview/:id/result" element={<InterviewResult />} />

          {/* admins only */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}