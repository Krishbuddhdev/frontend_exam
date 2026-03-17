import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { doctorAPI } from '../services/api';
import './Doctor.css';

const Doctor = () => {
  const { user, logout } = useAuth();
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [activeView, setActiveView] = useState('queue'); // 'queue', 'prescription', 'report'
  const [prescription, setPrescription] = useState({ 
    medicines: [{ name: '', dosage: '', duration: '' }], 
    notes: '' 
  });
  const [report, setReport] = useState({ diagnosis: '', tests: '', remarks: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchQueue();
  }, []);

  useEffect(() => {
    // If user navigates to prescription/report view via header without selecting a patient,
    // try to auto-select the first 'in-progress' patient.
    if (!selectedPatient && (activeView === 'prescription' || activeView === 'report')) {
      const inProgressPatient = queue.find(q => q.status === 'in-progress');
      if (inProgressPatient) {
        setSelectedPatient(inProgressPatient);
      }
    }
  }, [activeView, queue, selectedPatient]);

  const fetchQueue = async () => {
    try {
      const response = await doctorAPI.getTodayQueue();
      setQueue(response.data);
    } catch (err) {
      setError('Failed to load queue');
    } finally {
      setLoading(false);
    }
  };

  const handleAddPrescription = async (e) => {
    e.preventDefault();
    if (!selectedPatient) {
      setError('Please select a patient from the queue first');
      return;
    }
    setError('');
    
    try {
      const appId = selectedPatient.appointmentId || selectedPatient.appointment_id || selectedPatient.appointment?.id || selectedPatient.id;
      const payload = {
        medicines: prescription.medicines.filter(m => m.name.trim() !== '')
      };
      if (prescription.notes) {
        payload.notes = prescription.notes;
      }
      await doctorAPI.addPrescription(appId, payload);
      setSuccess('Prescription added successfully!');
      setPrescription({ medicines: [{ name: '', dosage: '', duration: '' }], notes: '' });
      setActiveView('queue');
      fetchQueue();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to add prescription');
    }
  };

  const addMedicineRow = () => {
    setPrescription({
      ...prescription,
      medicines: [...prescription.medicines, { name: '', dosage: '', duration: '' }]
    });
  };

  const updateMedicineRow = (index, field, value) => {
    const updatedMedicines = [...prescription.medicines];
    updatedMedicines[index][field] = value;
    setPrescription({ ...prescription, medicines: updatedMedicines });
  };

  const handleAddReport = async (e) => {
    e.preventDefault();
    if (!selectedPatient) {
      setError('Please select a patient from the queue first');
      return;
    }
    setError('');
    
    try {
      const appId = selectedPatient.appointmentId || selectedPatient.appointment_id || selectedPatient.appointment?.id || selectedPatient.id;
      const payload = {
        diagnosis: report.diagnosis
      };
      if (report.tests) payload.testRecommended = report.tests;
      if (report.remarks) payload.remarks = report.remarks;
      await doctorAPI.addReport(appId, payload);
      setSuccess('Report added successfully!');
      setReport({ diagnosis: '', tests: '', remarks: '' });
      setActiveView('queue');
      fetchQueue();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to add report');
    }
  };

  const openPrescriptionPage = (patient) => {
    setSelectedPatient(patient);
    setPrescription({ medicines: [{ name: '', dosage: '', duration: '' }], notes: '' });
    setActiveView('prescription');
  };

  const openReportPage = (patient) => {
    setSelectedPatient(patient);
    setReport({ diagnosis: '', tests: '', remarks: '' });
    setActiveView('report');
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

  const inProgressPatient = queue.find(q => q.status === 'in-progress');

  return (
    <div className="doctor-container">
      <header className="doctor-header">
        <div className="header-left">
          <h1>Clinic Queue</h1>
          <span className="clinic-info">{user?.clinicName}</span>
          <span className="role-badge">doctor</span>
        </div>
        <div className="header-right">
          <span className={`nav-item ${activeView === 'queue' ? 'active' : ''}`} onClick={() => setActiveView('queue')}>Today's Queue</span>
          <span className={`nav-item ${activeView === 'prescription' ? 'active' : ''}`} onClick={() => setActiveView('prescription')}>Add Prescription</span>
          <span className={`nav-item ${activeView === 'report' ? 'active' : ''}`} onClick={() => setActiveView('report')}>Add Report</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </header>

      <div className="doctor-content">
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-banner">{success}</div>}

        {activeView === 'queue' && (
          <>
            <div className="header-title-section">
              <h2>Today's Queue</h2>
            </div>
            <div className="queue-section">
              {loading ? (
                <div className="loading">Loading queue...</div>
              ) : queue.length === 0 ? (
                <p className="no-data">No patients in queue today</p>
              ) : (
                <table className="queue-table">
                  <thead>
                    <tr>
                      <th>Token</th>
                      <th>Patient</th>
                      <th>Status</th>
                      <th>Appointment ID</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {queue.map((entry) => (
                      <tr key={entry.id}>
                        <td>
                          <span className="token-number-sq">{entry.tokenNumber || entry.token || entry.queueEntry?.tokenNumber || '?'}</span>
                        </td>
                        <td>{entry.patientName || entry.appointment?.patient?.name || entry.appointment?.user?.name || entry.patient?.name || entry.user?.name || 'Unknown Patient'}</td>
                        <td>
                          <span className={`status-badge-outline ${getStatusBadge(entry.status)}`}>
                            {entry.status?.replace('_', ' ') || entry.status}
                          </span>
                        </td>
                        <td>{entry.appointmentId || entry.appointment_id || entry.appointment?.id || '?'}</td>
                        <td>
                          <div className="patient-actions">
                            <button
                              onClick={() => openPrescriptionPage(entry)}
                              className="action-btn-teal"
                            >
                              Add medicine
                            </button>
                            <button
                              onClick={() => openReportPage(entry)}
                              className="action-btn-gray"
                            >
                              Add report
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {activeView === 'prescription' && (
          <>
            <div className="header-title-section">
              <h2>Add Prescription</h2>
            </div>
            <div className="form-card">
              <div className="patient-info-display">
                <span className="info-label">Prescription for:</span>
                <span className="info-value">{selectedPatient?.patientName || selectedPatient?.appointment?.patient?.name || 'No patient selected'}</span>
              </div>
              <div className="form-group full-width">
                <label>Appointment ID</label>
                <input 
                  type="text" 
                  value={selectedPatient?.appointmentId || selectedPatient?.appointment_id || selectedPatient?.appointment?.id || selectedPatient?.id || ''} 
                  readOnly 
                  className="read-only-input"
                />
              </div>

              <div className="med-section">
                <h3>Medicines</h3>
                <div className="med-header">
                  <span>Name</span>
                  <span>Dosage</span>
                  <span>Duration</span>
                </div>
                <div className="med-rows">
                  {prescription.medicines.map((med, index) => (
                    <div key={index} className="med-row">
                      <input
                        type="text"
                        placeholder="e.g. Paracetamol"
                        value={med.name}
                        onChange={(e) => updateMedicineRow(index, 'name', e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder="e.g. 500mg"
                        value={med.dosage}
                        onChange={(e) => updateMedicineRow(index, 'dosage', e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder="e.g. 5 days"
                        value={med.duration}
                        onChange={(e) => updateMedicineRow(index, 'duration', e.target.value)}
                      />
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addMedicineRow} className="add-row-btn">
                  + Add medicine
                </button>
              </div>

              <div className="form-group full-width mt-1">
                <label>Notes (optional)</label>
                <textarea
                  placeholder="e.g. After food"
                  value={prescription.notes}
                  onChange={(e) => setPrescription({ ...prescription, notes: e.target.value })}
                  rows="3"
                />
              </div>

              <button onClick={handleAddPrescription} className="save-btn">Save Prescription</button>
            </div>
          </>
        )}

        {activeView === 'report' && (
          <>
            <div className="header-title-section">
              <h2>Add Medical Report</h2>
            </div>
            <div className="form-card">
              <div className="patient-info-display">
                <span className="info-label">Report for:</span>
                <span className="info-value">{selectedPatient?.patientName || selectedPatient?.appointment?.patient?.name || 'No patient selected'}</span>
              </div>
              <div className="form-group full-width">
                <label>Appointment ID</label>
                <input 
                  type="text" 
                  value={selectedPatient?.appointmentId || selectedPatient?.appointment_id || selectedPatient?.appointment?.id || selectedPatient?.id || ''} 
                  readOnly 
                  className="read-only-input"
                />
              </div>

              <div className="form-group full-width">
                <label>Diagnosis *</label>
                <input
                  type="text"
                  placeholder="e.g. Viral Fever"
                  value={report.diagnosis}
                  onChange={(e) => setReport({ ...report, diagnosis: e.target.value })}
                  required
                />
              </div>

              <div className="form-group full-width">
                <label>Test recommended (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Blood Test"
                  value={report.tests}
                  onChange={(e) => setReport({ ...report, tests: e.target.value })}
                />
              </div>

              <div className="form-group full-width">
                <label>Remarks (optional)</label>
                <textarea
                  placeholder="e.g. Rest for 3 days"
                  value={report.remarks}
                  onChange={(e) => setReport({ ...report, remarks: e.target.value })}
                  rows="3"
                />
              </div>

              <button onClick={handleAddReport} className="save-btn">Save Report</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Doctor;
