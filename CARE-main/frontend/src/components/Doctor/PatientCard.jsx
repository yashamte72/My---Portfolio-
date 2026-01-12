import React, { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import { heartRateAPI, warningsAPI } from '../../services/api';
import HeartRateChart from '../Patient/HeartRateChart';
import WarningsList from '../Patient/WarningsList';

const PatientCard = ({ patient, id }) => {
  const [expanded, setExpanded] = useState(false);
  const [heartRateHistory, setHeartRateHistory] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const [detailsLoaded, setDetailsLoaded] = useState(false);
  const { loading, callApi } = useApi();

  // Load patient details when expanded
  useEffect(() => {
    if (expanded && !detailsLoaded) {
      loadPatientDetails();
    }
  }, [expanded, detailsLoaded]);

  const loadPatientDetails = async () => {
    try {
      const [historyData, warningsData] = await Promise.all([
        callApi(() => heartRateAPI.getHeartRateHistory(patient._id), null, false),
        callApi(() => warningsAPI.getUserWarnings(patient._id), null, false)
      ]);

      setHeartRateHistory(historyData.history || []);
      setWarnings(warningsData.warnings || []);
      setDetailsLoaded(true);
    } catch (error) {
      console.error('Failed to load patient details:', error);
    }
  };

  const getHeartRateStatus = (hr) => {
    if (!hr) return 'unknown';
    if (hr < 40 || hr > 150) return 'critical';
    if (hr < 50 || hr > 120) return 'warning';
    if (hr >= 60 && hr <= 100) return 'normal';
    return 'abnormal';
  };

  const getLastSeenText = (timestamp) => {
    if (!timestamp) return 'Never';
    
    const now = new Date();
    const lastSeen = new Date(timestamp);
    const diffMs = now - lastSeen;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 24 * 60) return `${Math.floor(diffMins / 60)}h ago`;
    return `${Math.floor(diffMins / (24 * 60))}d ago`;
  };

  const currentHR = patient.currentHeartRate?.heartRate;
  const status = getHeartRateStatus(currentHR);
  const lastSeen = getLastSeenText(patient.currentHeartRate?.timestamp);
  const isOnline = patient.currentHeartRate && 
    new Date(patient.currentHeartRate.timestamp) > new Date(Date.now() - 5*60*1000);

  return (
    <div id={id} className={`patient-card ${status}`}>
      <div className="patient-header" onClick={() => setExpanded(!expanded)}>
        <div className="patient-info">
          <div className="patient-name-row">
            <h3>{patient.name}</h3>
            <div className={`online-indicator ${isOnline ? 'online' : 'offline'}`}>
              {isOnline ? '🟢' : '⚫'}
            </div>
          </div>
          
          <p className="patient-email">{patient.email}</p>
          
          <div className="patient-meta">
            <span className="last-seen">Last seen: {lastSeen}</span>
            {patient.recentWarnings && patient.recentWarnings.length > 0 && (
              <span className="warning-indicator">
                {patient.recentWarnings.length} warning{patient.recentWarnings.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>

        <div className="patient-vitals">
          {currentHR ? (
            <div className="current-hr">
              <div className="hr-display">
                <span className="hr-value">{currentHR}</span>
                <span className="hr-unit">bpm</span>
              </div>
              <div className={`hr-status ${status}`}>
                {status === 'normal' && 'Normal'}
                {status === 'warning' && 'Warning'}
                {status === 'critical' && 'Critical'}
                {status === 'abnormal' && 'Abnormal'}
                {status === 'unknown' && 'No Data'}
              </div>
            </div>
          ) : (
            <div className="no-data">
              <span>No HR Data</span>
            </div>
          )}
          
          <div className="expand-indicator">
            <span className={`expand-icon ${expanded ? 'expanded' : ''}`}>
              ▼
            </span>
          </div>
        </div>
      </div>

      {expanded && (
        <div className="patient-details">
          {loading && !detailsLoaded ? (
            <div className="details-loading">
              <div className="loading-spinner"></div>
              <p>Loading patient details...</p>
            </div>
          ) : (
            <div className="details-content">
              <div className="details-grid">
                <div className="chart-section">
                  <div className="section-header">
                    <h4>Heart Rate History</h4>
                    <span className="data-points">
                      {heartRateHistory.length} data points
                    </span>
                  </div>
                  <HeartRateChart data={heartRateHistory} />
                </div>
                
                <div className="warnings-section">
                  <div className="section-header">
                    <h4>Recent Warnings</h4>
                    <span className="warning-count">
                      {warnings.length} total
                    </span>
                  </div>
                  <WarningsList warnings={warnings.slice(0, 10)} />
                </div>
              </div>
              
              <div className="patient-actions">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    loadPatientDetails();
                  }}
                  className="refresh-patient-btn"
                  disabled={loading}
                >
                  {loading ? 'Refreshing...' : 'Refresh Data'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PatientCard;