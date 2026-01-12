import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import { useApi } from '../../hooks/useApi';
import { patientAPI } from '../../services/api';
import PatientCard from './PatientCard';
import AssignPatient from './AssignPatient';
import { toast } from 'react-toastify';
import './DoctorDashboard.css';

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const { socket, connected } = useSocket();
  const { loading, callApi } = useApi();
  
  const [patients, setPatients] = useState([]);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    withWarnings: 0,
    critical: 0,
    connected: 0
  });

  // Load patients data
  const loadPatients = useCallback(async () => {
    if (!user?.id) return;

    try {
      setPatientsLoading(true);
      const data = await callApi(
        () => patientAPI.getDoctorPatients(user.id),
        null,
        false
      );
      
      setPatients(data.patients || []);
      updateStats(data.patients || []);
    } catch (error) {
      console.error('Failed to load patients:', error);
      toast.error('Failed to load patients');
    } finally {
      setPatientsLoading(false);
    }
  }, [user?.id, callApi]);

  // Update dashboard statistics
  const updateStats = (patientsData) => {
    const stats = {
      total: patientsData.length,
      withWarnings: patientsData.filter(p => 
        p.recentWarnings && p.recentWarnings.length > 0
      ).length,
      critical: patientsData.filter(p => 
        p.currentHeartRate && (
          p.currentHeartRate.heartRate < 40 || 
          p.currentHeartRate.heartRate > 150
        )
      ).length,
      connected: patientsData.filter(p => 
        p.currentHeartRate && 
        new Date(p.currentHeartRate.timestamp) > new Date(Date.now() - 5*60*1000)
      ).length
    };
    setStats(stats);
  };

  // Initial load
  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  // Socket event listeners
  useEffect(() => {
    if (!socket || !user?.id) return;

    const handleHeartRateUpdate = (data) => {
      setPatients(prevPatients => {
        const updatedPatients = prevPatients.map(patient => 
          patient._id === data.patientId 
            ? { 
                ...patient, 
                currentHeartRate: { 
                  heartRate: data.heartRate, 
                  timestamp: data.timestamp 
                } 
              }
            : patient
        );
        updateStats(updatedPatients);
        return updatedPatients;
      });
    };

    const handleWarningUpdate = (data) => {
      if (data.doctorId === user.id) {
        // Show notification
        toast.warn(
          `${data.warning.patientName}: ${data.warning.message}`,
          {
            autoClose: 15000,
            className: data.warning.type === 'critical' ? 'toast-critical' : 'toast-warning',
            onClick: () => {
              // Scroll to patient card
              const patientElement = document.getElementById(`patient-${data.patientId}`);
              if (patientElement) {
                patientElement.scrollIntoView({ behavior: 'smooth' });
              }
            }
          }
        );

        // Update patient data
        setPatients(prevPatients => {
          const updatedPatients = prevPatients.map(patient => 
            patient._id === data.patientId 
              ? { 
                  ...patient, 
                  recentWarnings: [
                    data.warning, 
                    ...(patient.recentWarnings || [])
                  ].slice(0, 10)
                }
              : patient
          );
          updateStats(updatedPatients);
          return updatedPatients;
        });
      }
    };

    socket.on('heartRate', handleHeartRateUpdate);
    socket.on('warning', handleWarningUpdate);

    return () => {
      socket.off('heartRate', handleHeartRateUpdate);
      socket.off('warning', handleWarningUpdate);
    };
  }, [socket, user?.id]);

  const handlePatientAssigned = (newPatient) => {
    setPatients(prev => {
      const updated = [...prev, newPatient];
      updateStats(updated);
      return updated;
    });
  };

  const refreshData = () => {
    loadPatients();
    toast.info('Patient data refreshed');
  };

  return (
    <div className="doctor-dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Doctor Dashboard</h1>
          <div className="connection-status">
            <span className={`status-indicator ${connected ? 'connected' : 'disconnected'}`}>
              {connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
        
        <div className="header-right">
          <span className="welcome-text">Welcome, Dr. {user?.name}</span>
          <button onClick={refreshData} className="refresh-btn" disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button onClick={logout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        {/* Dashboard Stats */}
        <div className="stats-grid">
          <div className="stat-card total">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <div className="stat-value">{stats.total}</div>
              <div className="stat-label">Total Patients</div>
            </div>
          </div>
          
          <div className="stat-card connected">
            <div className="stat-icon">🟢</div>
            <div className="stat-content">
              <div className="stat-value">{stats.connected}</div>
              <div className="stat-label">Recently Active</div>
            </div>
          </div>
          
          <div className="stat-card warnings">
            <div className="stat-icon">⚠️</div>
            <div className="stat-content">
              <div className="stat-value">{stats.withWarnings}</div>
              <div className="stat-label">With Warnings</div>
            </div>
          </div>
          
          <div className="stat-card critical">
            <div className="stat-icon">🚨</div>
            <div className="stat-content">
              <div className="stat-value">{stats.critical}</div>
              <div className="stat-label">Critical</div>
            </div>
          </div>
        </div>

        {/* Assign Patient Section */}
        <div className="section-card">
          <div className="section-header">
            <h2>Assign New Patient</h2>
            <p>Enter a patient's email address to assign them to your care</p>
          </div>
          <AssignPatient onPatientAssigned={handlePatientAssigned} />
        </div>

        {/* Patients List */}
        <div className="section-card">
          <div className="section-header">
            <h2>Your Patients</h2>
            <div className="patients-count">
              {patientsLoading ? 'Loading...' : `${patients.length} patient${patients.length !== 1 ? 's' : ''}`}
            </div>
          </div>
          
          {patientsLoading ? (
            <div className="patients-loading">
              <div className="loading-spinner"></div>
              <p>Loading patients...</p>
            </div>
          ) : patients.length === 0 ? (
            <div className="no-patients">
              <div className="no-patients-icon">👨‍⚕️</div>
              <h3>No patients assigned yet</h3>
              <p>Use the form above to assign patients to your care. 
                 Patients will need to register first with their email address.</p>
            </div>
          ) : (
            <div className="patients-grid">
              {patients.map(patient => (
                <PatientCard 
                  key={patient._id} 
                  patient={patient}
                  id={`patient-${patient._id}`}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DoctorDashboard;