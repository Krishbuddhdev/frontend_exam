import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../services/api';
import './Admin.css';

const Admin = () => {
  const { user, logout } = useAuth();
  const [clinic, setClinic] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'receptionist',
    phone: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [clinicRes, usersRes] = await Promise.all([
        adminAPI.getClinic(),
        adminAPI.getUsers()
      ]);
      setClinic(clinicRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      await adminAPI.createUser(newUser);
      setSuccess(`${newUser.role.charAt(0).toUpperCase() + newUser.role.slice(1)} created. They can sign in with the email and password you set.`);
      setNewUser({ name: '', email: '', password: '', role: 'receptionist', phone: '' });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to create user');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await adminAPI.deleteUser(userId);
      setSuccess('User deleted successfully!');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to delete user');
    }
  };

  const getRoleBadgeClass = (role) => {
    const classes = {
      admin: 'badge-admin',
      doctor: 'badge-doctor',
      receptionist: 'badge-receptionist',
      patient: 'badge-patient'
    };
    return classes[role] || 'badge-default';
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="admin-container">
      <header className="admin-header">
        <div className="header-left">
          <h1>Clinic Queue</h1>
          <span className="clinic-info">
            {clinic?.name || user?.clinicName}
          </span>
          <span className="role-badge">admin</span>
        </div>
        <div className="header-right">
          <span className="nav-item">My Clinic</span>
          <span className="nav-item">Users</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="admin-content">
        {error && <div className="error-message">{error}</div>}

        <h2 className="page-title">Clinic Users</h2>

        <div className="add-user-card">
          <h2>Add receptionist, doctor, or patient</h2>
          <p className="subtitle">Create a user in your clinic. They will sign in with the email and password you set (no registration).</p>
          
          {success && <div className="success-banner">{success}</div>}

          <form onSubmit={handleCreateUser} className="add-user-form">
            <div className="form-row">
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  placeholder="At least 3 characters"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  required
                />
              </div>
            </div>
            
            <div className="form-row three-cols">
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="Min 6 characters"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Role</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <option value="receptionist">Receptionist</option>
                  <option value="doctor">Doctor</option>
                  <option value="patient">Patient</option>
                </select>
              </div>
              <div className="form-group">
                <label>Phone (optional)</label>
                <input
                  type="text"
                  value={newUser.phone}
                  onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                />
              </div>
            </div>
            
            <button type="submit" className="add-btn">Add user</button>
          </form>
        </div>

        <div className="users-card">
          <h2>Users in this clinic</h2>
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Phone</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`role-badge-table ${getRoleBadgeClass(u.role)}`}>
                      {u.role.charAt(0).toUpperCase() + u.role.slice(1)}
                    </span>
                  </td>
                  <td>{u.phone || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Admin;
