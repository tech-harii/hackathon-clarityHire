import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Jobs from './pages/Jobs'
import JobDetail from './pages/JobDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import Documents from './pages/Documents'
import Dashboard from './pages/Dashboard'
import AiSummary from './pages/AiSummary'
import CandidateHome from './pages/CandidateHome'
import RecruiterDashboard from './pages/RecruiterDashboard'
import CandidateDetail from './pages/CandidateDetail'
import JobDescription from './pages/JobDescription'
import Assessment from './pages/Assessment'
import AdminDashboard from './pages/AdminDashboard'
import FindJobs from './pages/FindJobs'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/recruiter-dashboard" element={<RecruiterDashboard />} />
        <Route path="/dashboard/candidates/:id" element={<CandidateDetail />} />
        <Route path="/dashboard/candidates/:id/ai-summary" element={<AiSummary />} />
        <Route path="/dashboard/job-description" element={<JobDescription />} />
        <Route path="/assessment/:jobApplicationId" element={<Assessment />} />
        <Route path="/assessments" element={<Assessment />} />
        <Route path="/candidate/home" element={<CandidateHome />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/find-jobs" element={<FindJobs />} />
      </Routes>
    </Layout>
  )
}

export default App
