import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { queueAPI } from '../services/api';
import './Receptionist.css';

const Receptionist = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isDisplay = location.pathname.includes('/display');
  
  const [queue, setQueue] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchQueue();
  }, [date]);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const response = await queueAPI.getQueue(date);
      setQueue(response.data);
    } catch (err) {
      setError('Failed to load queue');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (queueId, newStatus) => {
    setError('');
    setSuccess('');
    
    try {
      await queueAPI.updateQueueStatus(queueId, newStatus);
      setSuccess(`Status updated to ${newStatus}`);
      fetchQueue();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to update status');
    }
  };

  const getStatusBadge = (status) => {
    const classes = {
      waiting: 'status-waiting',
      'in-progress': 'status-in-progress',
      done: 'status-done',
      skipped: 'status-skipped'
    };
    return classes[status] || 'status-default';
  };

  const getNextAction = (currentStatus) => {
    if (currentStatus === 'waiting') {
      return (
        <div className="action-buttons">
          <button
            onClick={(e) => {
              const queueId = parseInt(e.target.dataset.id);
              updateStatus(queueId, 'in-progress');
            }}
            className="action-btn start-btn"
            data-id={queue.find(q => q.status === 'waiting')?.id}
          >
            Start
          </button>
          <button
            onClick={(e) => {
              const queueId = parseInt(e.target.dataset.id);
              updateStatus(queueId, 'skipped');
            }}
            className="action-btn skip-btn"
            data-id={queue.find(q => q.status === 'waiting')?.id}
          >
            Skip
          </button>
        </div>
      );
    }
    if (currentStatus === 'in-progress') {
      return (
        <button
          onClick={(e) => {
            const queueId = parseInt(e.target.dataset.id);
            updateStatus(queueId, 'done');
          }}
          className="action-btn complete-btn"
          data-id={queue.find(q => q.status === 'in-progress')?.id}
        >
          Complete
        </button>
      );
    }
    return null;
  };

  const waitingCount = queue.filter(q => q.status === 'waiting').length;
  const inProgressCount = queue.filter(q => q.status === 'in-progress').length;
  const doneCount = queue.filter(q => q.status === 'done').length;

  return (
    <div className="receptionist-container">
      <header className="receptionist-header">
        <div className="header-left">
          <h1>Clinic Queue</h1>
          <span className="clinic-info">{user?.clinicName}</span>
          <span className="role-badge">receptionist</span>
        </div>
        <div className="header-right">
          <span 
            className="nav-item" 
            onClick={() => navigate('/receptionist')}
            style={{ fontWeight: !isDisplay ? 'bold' : 'normal' }}
          >
            Queue (manage)
          </span>
          <span 
            className="nav-item" 
            onClick={() => navigate('/receptionist/display')}
            style={{ fontWeight: isDisplay ? 'bold' : 'normal' }}
          >
            TV display
          </span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="receptionist-content">
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="header-title-section">
          <h2>{isDisplay ? 'TV display – Queue' : 'Queue (manage)'}</h2>
        </div>

        <div className="date-selector-card">
          <div className="date-selector-wrapper">
            <label>Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          {isDisplay && (
            <div className="tv-queue-list">
              {queue.filter(q => q.status === 'in-progress' || q.status === 'waiting').map(entry => (
                <div key={entry.id} className="tv-patient-card">
                  <span className="tv-token">{entry.tokenNumber || entry.token || entry.queueEntry?.tokenNumber || '?'}</span>
                  <span className="tv-name">{entry.patientName || entry.appointment?.patient?.name || entry.appointment?.user?.name || entry.patient?.name || entry.user?.name || 'Unknown Patient'}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {!isDisplay && (
          <div className="queue-section">
            {loading ? (
              <div className="loading">Loading queue...</div>
            ) : queue.length === 0 ? (
              <p className="no-data">No patients in queue for this date</p>
            ) : (
              <table className="queue-table">
                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Patient</th>
                    <th>Phone</th>
                    <th>Time slot</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {queue.map((entry) => (
                    <tr key={entry.id} className={entry.status === 'in-progress' ? 'current-patient' : ''}>
                      <td className="token-cell">
                        <span className="token-number">{entry.tokenNumber || entry.token || entry.queueEntry?.tokenNumber || '?'}</span>
                      </td>
                      <td>{entry.patientName || entry.appointment?.patient?.name || entry.appointment?.user?.name || entry.patient?.name || entry.user?.name || `Keys: ${Object.keys(entry).join(', ')}`}</td>
                      <td>{entry.patientPhone || entry.appointment?.patient?.phone || '—'}</td>
                      <td>{entry.timeSlot || entry.appointment?.timeSlot || entry.appointmentTime || entry.queueDate || '15:45-16:00'}</td>
                      <td>
                        <span className={`status-badge ${getStatusBadge(entry.status)}`}>
                          {entry.status?.replace('_', ' ') || entry.status}
                        </span>
                      </td>
                      <td>
                        {entry.status === 'waiting' && (
                          <div className="action-buttons">
                            <button
                              onClick={() => updateStatus(entry.id, 'in-progress')}
                              className="action-btn start-btn"
                            >
                              In progress
                            </button>
                            <button
                              onClick={() => updateStatus(entry.id, 'skipped')}
                              className="action-btn skip-btn"
                            >
                              Skip
                            </button>
                          </div>
                        )}
                        {entry.status === 'in-progress' && (
                          <button
                            onClick={() => updateStatus(entry.id, 'done')}
                            className="action-btn complete-btn"
                          >
                            Complete
                          </button>
                        )}
                        {entry.status === 'done' && (
                          <span className="completed-text">✓ Completed</span>
                        )}
                        {entry.status === 'skipped' && (
                          <span className="skipped-text">⊘ Skipped</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Receptionist;
