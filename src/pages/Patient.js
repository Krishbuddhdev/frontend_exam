import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { appointmentAPI, patientAPI } from '../services/api';
import './Patient.css';

const Patient = () => {
  const { user, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('dashboard'); // 'dashboard', 'book', 'appointments', 'prescriptions', 'reports'
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [newAppointment, setNewAppointment] = useState({
    date: '',
    time: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [appointmentsRes, prescriptionsRes, reportsRes] = await Promise.all([
        appointmentAPI.getMyAppointments(),
        patientAPI.getMyPrescriptions(),
        patientAPI.getMyReports()
      ]);
      setAppointments(appointmentsRes.data);
      setPrescriptions(prescriptionsRes.data);
      setReports(reportsRes.data);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const payload = {
        appointmentDate: newAppointment.date,
        timeSlot: newAppointment.time
      };
      await appointmentAPI.createAppointment(payload);
      setSuccess('Appointment booked successfully!');
      setNewAppointment({ date: '', time: '' });
      setActiveView('appointments');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to book appointment');
    }
  };

  const getStatusBadge = (status) => {
    const classes = {
      queued: 'status-queued',
      'in-progress': 'status-in-progress',
      done: 'status-done',
      skipped: 'status-skipped'
    };
    return classes[status] || 'status-default';
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="patient-container">
      <header className="patient-header">
        <div className="header-left">
          <h1>Clinic Queue</h1>
          <span className="clinic-info">{user?.clinicName}</span>
          <span className="role-badge">patient</span>
        </div>
        <div className="header-right">
          <span className={`nav-item ${activeView === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveView('dashboard')}>Dashboard</span>
          <span className={`nav-item ${activeView === 'book' ? 'active' : ''}`} onClick={() => setActiveView('book')}>Book Appointment</span>
          <span className={`nav-item ${activeView === 'appointments' ? 'active' : ''}`} onClick={() => setActiveView('appointments')}>My Appointments</span>
          <span className={`nav-item ${activeView === 'prescriptions' ? 'active' : ''}`} onClick={() => setActiveView('prescriptions')}>My Prescriptions</span>
          <span className={`nav-item ${activeView === 'reports' ? 'active' : ''}`} onClick={() => setActiveView('reports')}>My Reports</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="patient-content">
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-banner">{success}</div>}

        {activeView === 'dashboard' && (
          <>
            <h2 className="page-title">Patient Dashboard</h2>
            <div className="welcome-card">
              <h3>Welcome</h3>
              <p>Use the menu to book an appointment, view your appointments, prescriptions, or medical reports.</p>
              <div className="quick-actions">
                <button onClick={() => setActiveView('book')} className="action-btn-teal">Book Appointment</button>
                <button onClick={() => setActiveView('appointments')} className="action-btn-gray">My Appointments</button>
                <button onClick={() => setActiveView('prescriptions')} className="action-btn-gray">My Prescriptions</button>
                <button onClick={() => setActiveView('reports')} className="action-btn-gray">My Reports</button>
              </div>
            </div>
          </>
        )}

        {activeView === 'book' && (
          <>
            <h2 className="page-title">Book Appointment</h2>
            <div className="form-card">
              <form onSubmit={handleBookAppointment}>
                <div className="form-group full-width">
                  <label>Date</label>
                  <input
                    type="date"
                    value={newAppointment.date}
                    onChange={(e) => setNewAppointment({ ...newAppointment, date: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
                <div className="form-group full-width">
                  <label>Time Slot</label>
                  <select
                    value={newAppointment.time}
                    onChange={(e) => setNewAppointment({ ...newAppointment, time: e.target.value })}
                    required
                  >
                    <option value="" disabled>Select a time slot</option>
                    <option value="09:00-09:15">09:00 - 09:15</option>
                    <option value="09:15-09:30">09:15 - 09:30</option>
                    <option value="09:30-09:45">09:30 - 09:45</option>
                    <option value="09:45-10:00">09:45 - 10:00</option>
                    <option value="10:00-10:15">10:00 - 10:15</option>
                    <option value="10:15-10:30">10:15 - 10:30</option>
                    <option value="10:30-10:45">10:30 - 10:45</option>
                    <option value="10:45-11:00">10:45 - 11:00</option>
                    <option value="11:00-11:15">11:00 - 11:15</option>
                    <option value="11:15-11:30">11:15 - 11:30</option>
                    <option value="11:30-11:45">11:30 - 11:45</option>
                    <option value="11:45-12:00">11:45 - 12:00</option>
                    <option value="14:00-14:15">14:00 - 14:15</option>
                    <option value="14:15-14:30">14:15 - 14:30</option>
                    <option value="14:30-14:45">14:30 - 14:45</option>
                    <option value="14:45-15:00">14:45 - 15:00</option>
                  </select>
                </div>
                <button type="submit" className="save-btn">Book Appointment</button>
              </form>
            </div>
          </>
        )}

        {activeView === 'appointments' && (
          <>
            <h2 className="page-title">My Appointments</h2>
            <div className="content-card">
              {appointments.length === 0 ? (
                <p className="no-data">No appointments found</p>
              ) : (
                <div className="appointments-grid">
                  {appointments.map((apt) => (
                    <div key={apt.id} className="appointment-card">
                      <div className="appointment-date">
                        <span className="date">{new Date(apt.date).toLocaleDateString()}</span>
                        <span className="time">{apt.time}</span>
                      </div>
                      <div className="appointment-info">
                        <span className={`status-badge ${getStatusBadge(apt.queueStatus)}`}>
                          {apt.queueStatus || 'queued'}
                        </span>
                        {apt.queueToken && (
                          <span className="token">Token: {apt.queueToken}</span>
                        )}
                      </div>
                      <button
                        onClick={async () => {
                          try {
                            const res = await appointmentAPI.getAppointment(apt.id);
                            setSelectedAppointment(res.data);
                          } catch (err) {
                            setError('Failed to load appointment details');
                          }
                        }}
                        className="view-btn"
                      >
                        View Details
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {activeView === 'prescriptions' && (
          <>
            <h2 className="page-title">My Prescriptions</h2>
            <div className="content-card">
              {prescriptions.length === 0 ? (
                <p className="no-data">No prescriptions found</p>
              ) : (
                <div className="prescriptions-list">
                  {prescriptions.map((rx) => (
                    <div key={rx.id} className="prescription-card">
                      <h3>Appointment: {new Date(rx.appointmentDate).toLocaleDateString()}</h3>
                      <div className="medicines-list">
                        <strong>Medicines:</strong>
                        {Array.isArray(rx.medicines) ? (
                          <ul className="medicines-items">
                            {rx.medicines.map((med, idx) => (
                              <li key={idx}>
                                <span className="med-name">{med.name}</span> - 
                                <span className="med-dosage"> {med.dosage}</span> 
                                <span className="med-duration"> ({med.duration})</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p>{rx.medicines}</p>
                        )}
                      </div>
                      <p><strong>Notes:</strong> {rx.notes || 'N/A'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {activeView === 'reports' && (
          <>
            <h2 className="page-title">My Reports</h2>
            <div className="content-card">
              {reports.length === 0 ? (
                <p className="no-data">No reports found</p>
              ) : (
                <div className="reports-list">
                  {reports.map((report) => (
                    <div key={report.id} className="report-card">
                      <h3>Appointment: {new Date(report.appointmentDate).toLocaleDateString()}</h3>
                      <p><strong>Diagnosis:</strong> {report.diagnosis}</p>
                      <p><strong>Tests:</strong> {report.tests || 'N/A'}</p>
                      <p><strong>Remarks:</strong> {report.remarks || 'N/A'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Book Appointment</h2>
            <form onSubmit={handleBookAppointment}>
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={newAppointment.date}
                  onChange={(e) => setNewAppointment({ ...newAppointment, date: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              <div className="form-group">
                <label>Time Slot</label>
                <select
                  value={newAppointment.time}
                  onChange={(e) => setNewAppointment({ ...newAppointment, time: e.target.value })}
                  required
                >
                  <option value="" disabled>Select a time slot</option>
                  <option value="09:00-09:15">09:00 - 09:15</option>
                  <option value="09:15-09:30">09:15 - 09:30</option>
                  <option value="09:30-09:45">09:30 - 09:45</option>
                  <option value="09:45-10:00">09:45 - 10:00</option>
                  <option value="10:00-10:15">10:00 - 10:15</option>
                  <option value="10:15-10:30">10:15 - 10:30</option>
                  <option value="10:30-10:45">10:30 - 10:45</option>
                  <option value="10:45-11:00">10:45 - 11:00</option>
                  <option value="11:00-11:15">11:00 - 11:15</option>
                  <option value="11:15-11:30">11:15 - 11:30</option>
                  <option value="11:30-11:45">11:30 - 11:45</option>
                  <option value="11:45-12:00">11:45 - 12:00</option>
                  <option value="14:00-14:15">14:00 - 14:15</option>
                  <option value="14:15-14:30">14:15 - 14:30</option>
                  <option value="14:30-14:45">14:30 - 14:45</option>
                  <option value="14:45-15:00">14:45 - 15:00</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowBookingModal(false)} className="cancel-btn">
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  Book
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Appointment Details Modal */}
      {selectedAppointment && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Appointment Details</h2>
            <div className="appointment-details">
              <p><strong>Date:</strong> {new Date(selectedAppointment.date).toLocaleDateString()}</p>
              <p><strong>Time:</strong> {selectedAppointment.time}</p>
              <p><strong>Status:</strong> {selectedAppointment.queueStatus || 'queued'}</p>
              {selectedAppointment.queueToken && (
                <p><strong>Token:</strong> {selectedAppointment.queueToken}</p>
              )}
              {selectedAppointment.prescription && (
                <div className="detail-section">
                  <h3>Prescription</h3>
                  <p><strong>Medicines:</strong> {selectedAppointment.prescription.medicines}</p>
                  <p><strong>Notes:</strong> {selectedAppointment.prescription.notes || 'N/A'}</p>
                </div>
              )}
              {selectedAppointment.report && (
                <div className="detail-section">
                  <h3>Report</h3>
                  <p><strong>Diagnosis:</strong> {selectedAppointment.report.diagnosis}</p>
                  <p><strong>Tests:</strong> {selectedAppointment.report.tests || 'N/A'}</p>
                  <p><strong>Remarks:</strong> {selectedAppointment.report.remarks || 'N/A'}</p>
                </div>
              )}
            </div>
            <div className="modal-actions">
              <button onClick={() => setSelectedAppointment(null)} className="cancel-btn">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Patient;
