import { useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import './Layout.css'

export default function Layout({ children }: { children?: React.ReactNode }) {
  const navigate = useNavigate()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userPrivilege, setUserPrivilege] = useState<string>('')

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('auth_token')
      const userData = localStorage.getItem('user_data')
      setIsLoggedIn(!!token)
      if (userData) {
        try {
          const user = JSON.parse(userData)
          setUserPrivilege(user.privilege || '')
        } catch {
          setUserPrivilege('')
        }
      }
    }
    checkAuth()
    const interval = setInterval(checkAuth, 1000)
    return () => clearInterval(interval)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_data')
    setIsLoggedIn(false)
    navigate('/login')
  }

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault()
    if (isLoggedIn) {
      if (userPrivilege === 'admin') {
        navigate('/admin-dashboard')
      } else if (userPrivilege === 'Recruiter') {
        navigate('/recruiter-dashboard')
      } else {
        navigate('/candidate/home')
      }
    } else {
      navigate('/login')
    }
  }

  return (
    <div className="layout">
      <header className="header">
        <a href="/" className="logo-link" onClick={handleLogoClick}>
          <span className="logo-text">
            <span className="letter c">C</span>
            <span className="letter l">l</span>
            <span className="letter a">a</span>
            <span className="letter r">r</span>
            <span className="letter i">i</span>
            <span className="letter t">t</span>
            <span className="letter y">y</span>
            <span className="letter h">H</span>
            <span className="letter i2">i</span>
            <span className="letter r2">r</span>
            <span className="letter e">e</span>
          </span>
        </a>
        <div className="header-actions">
          {isLoggedIn && userPrivilege === 'Candidate' && (
            <button className="btn btn-primary" onClick={() => navigate('/candidate/home')}>Find Jobs</button>
          )}
          {isLoggedIn && userPrivilege === 'Recruiter' && (
            <button className="btn btn-primary" onClick={() => navigate('/recruiter-dashboard')}>Dashboard</button>
          )}
          {isLoggedIn && userPrivilege === 'admin' && (
            <button className="btn btn-primary" onClick={() => navigate('/admin-dashboard')}>Admin</button>
          )}
          {isLoggedIn && (
            <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
          )}
        </div>
      </header>
      <main className="main">
        {children ?? <Outlet />}
      </main>
    </div>
  )
}
