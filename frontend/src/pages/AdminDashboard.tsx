import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './AdminDashboard.css'

type User = {
  registration_numb: number
  userName: string
  first_name: string
  last_name: string
  email_id: string | null
  privilege: string
  gender: string | null
  country: string | null
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [newUser, setNewUser] = useState({
    userName: '',
    password: '',
    first_name: '',
    last_name: '',
    email_id: '',
    privilege: 'Candidate',
    gender: '',
    country: '',
  })

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/v1/admin/users')
      if (res.ok) {
        const data = await res.json()
        setUsers(data)
      }
    } catch (e) {
      console.error('Failed to fetch users', e)
    } finally {
      setLoading(false)
    }
  }

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/v1/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      })
      if (res.ok) {
        setShowAddModal(false)
        setNewUser({ userName: '', password: '', first_name: '', last_name: '', email_id: '', privilege: 'Candidate', gender: '', country: '' })
        fetchUsers()
      } else {
        const err = await res.json()
        alert(err.detail || 'Failed to add user')
      }
    } catch (e) {
      alert('Failed to add user')
    }
  }

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return

    try {
      const res = await fetch(`/api/v1/admin/users/${editingUser.registration_numb}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingUser),
      })
      if (res.ok) {
        setShowEditModal(false)
        setEditingUser(null)
        fetchUsers()
      } else {
        const err = await res.json()
        alert(err.detail || 'Failed to update user')
      }
    } catch (e) {
      alert('Failed to update user')
    }
  }

  const handleDeleteUser = async (regNum: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    try {
      const res = await fetch(`/api/v1/admin/users/${regNum}`, { method: 'DELETE' })
      if (res.ok) {
        fetchUsers()
      } else {
        alert('Failed to delete user')
      }
    } catch (e) {
      alert('Failed to delete user')
    }
  }

  const openEditModal = (user: User) => {
    setEditingUser({ ...user })
    setShowEditModal(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_data')
    navigate('/login')
  }

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <h1>Admin Dashboard</h1>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>+ Add User</button>
          <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <div className="admin-stats">
        <div className="stat-card">
          <h3>Total Users</h3>
          <p>{users.length}</p>
        </div>
        <div className="stat-card">
          <h3>Admins</h3>
          <p>{users.filter(u => u.privilege === 'admin').length}</p>
        </div>
        <div className="stat-card">
          <h3>Recruiters</h3>
          <p>{users.filter(u => u.privilege === 'Recruiter').length}</p>
        </div>
        <div className="stat-card">
          <h3>Candidates</h3>
          <p>{users.filter(u => u.privilege === 'Candidate').length}</p>
        </div>
      </div>

      <div className="admin-table-container">
        <h2>User Management</h2>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Privilege</th>
                <th>Gender</th>
                <th>Update</th>
                <th>Delete</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.registration_numb}>
                  <td>{user.userName}</td>
                  <td>{user.first_name}</td>
                  <td>{user.last_name}</td>
                  <td>
                    <span className={`badge badge-${user.privilege.toLowerCase()}`}>{user.privilege}</span>
                  </td>
                  <td>{user.gender || '-'}</td>
                  <td>
                    <button className="btn btn-update btn-sm" onClick={() => openEditModal(user)}>
                      Update
                    </button>
                  </td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(user.registration_numb)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Add New User</h2>
            <form onSubmit={handleAddUser}>
              <label>
                Username
                <input type="text" value={newUser.userName} onChange={e => setNewUser({ ...newUser, userName: e.target.value })} required />
              </label>
              <label>
                Password
                <input type="password" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} required />
              </label>
              <label>
                First Name
                <input type="text" value={newUser.first_name} onChange={e => setNewUser({ ...newUser, first_name: e.target.value })} required />
              </label>
              <label>
                Last Name
                <input type="text" value={newUser.last_name} onChange={e => setNewUser({ ...newUser, last_name: e.target.value })} required />
              </label>
              <label>
                Email
                <input type="email" value={newUser.email_id} onChange={e => setNewUser({ ...newUser, email_id: e.target.value })} />
              </label>
              <label>
                Gender
                <select value={newUser.gender} onChange={e => setNewUser({ ...newUser, gender: e.target.value })}>
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </label>
              <label>
                Country
                <input type="text" value={newUser.country} onChange={e => setNewUser({ ...newUser, country: e.target.value })} />
              </label>
              <label>
                Privilege
                <select value={newUser.privilege} onChange={e => setNewUser({ ...newUser, privilege: e.target.value })}>
                  <option value="Candidate">Candidate</option>
                  <option value="Recruiter">Recruiter</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add User</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditModal && editingUser && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Edit User</h2>
            <form onSubmit={handleUpdateUser}>
              <label>
                Username
                <input type="text" value={editingUser.userName} onChange={e => setEditingUser({ ...editingUser, userName: e.target.value })} required />
              </label>
              <label>
                First Name
                <input type="text" value={editingUser.first_name} onChange={e => setEditingUser({ ...editingUser, first_name: e.target.value })} required />
              </label>
              <label>
                Last Name
                <input type="text" value={editingUser.last_name} onChange={e => setEditingUser({ ...editingUser, last_name: e.target.value })} required />
              </label>
              <label>
                Email
                <input type="email" value={editingUser.email_id || ''} onChange={e => setEditingUser({ ...editingUser, email_id: e.target.value })} />
              </label>
              <label>
                Gender
                <select value={editingUser.gender || ''} onChange={e => setEditingUser({ ...editingUser, gender: e.target.value })}>
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </label>
              <label>
                Country
                <input type="text" value={editingUser.country || ''} onChange={e => setEditingUser({ ...editingUser, country: e.target.value })} />
              </label>
              <label>
                Privilege
                <select value={editingUser.privilege} onChange={e => setEditingUser({ ...editingUser, privilege: e.target.value })}>
                  <option value="Candidate">Candidate</option>
                  <option value="Recruiter">Recruiter</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => { setShowEditModal(false); setEditingUser(null) }}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
