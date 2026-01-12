import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import { useApi } from '../../hooks/useApi';
import { heartRateAPI, warningsAPI, googleFitAPI } from '../../services/api';
import HeartRateChart from './HeartRateChart';
import WarningsList from './WarningsList';
import { toast } from 'react-toastify';
import './PatientDashboard.css';

const PatientDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated, logout, refreshUser } = useAuth();
  const { socket, connected } = useSocket();
  const { loading, callApi } = useApi();
  
  const [currentHeartRate, setCurrentHeartRate] = useState(null);
  const [heartRateHistory, setHeartRateHistory] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Load dashboard data
  const loadDashboardData = useCallback(async () => {
    if (!user?.id) return;

    try {
      const [latestData, historyData, warningsData] = await Promise.all([
        callApi(() => heartRateAPI.getLatestHeartRate(user.id), null, false),
        callApi(() => heartRateAPI.getHeartRateHistory(user.id), null, false),
        callApi(() => warningsAPI.getUserWarnings(user.id), null, false)
      ]);

      setCurrentHeartRate(latestData.heartRate);
      setHeartRateHistory(historyData.history || []);
      setWarnings(warningsData.warnings || []);
      
      if (latestData.heartRate) {
        setLastUpdated(new Date().toISOString());
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  }, [user?.id, callApi]);

  // Handle OAuth callback
  useEffect(() => {
    const googleFitStatus = searchParams.get('google_fit');
    
    if (googleFitStatus === 'connected') {
      toast.success('Google Fit connected successfully!');
      refreshUser().then(() => {
        loadDashboardData();
      });
      setSearchParams({}); // Clear query params
    } else if (googleFitStatus === 'error') {
      toast.error('Failed to connect Google Fit. Please try again.');
      setSearchParams({}); // Clear query params
    }
  }, [searchParams, refreshUser, loadDashboardData, setSearchParams]);

  // Initial data load
  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      return;
    }

    loadDashboardData();
  }, [isAuthenticated, user?.id, loadDashboardData]);

  // Socket event listeners
  useEffect(() => {
    if (!socket || !user?.id) return;

    const handleHeartRateUpdate = (data) => {
      if (data.patientId === user.id) {
        setCurrentHeartRate({
          heartRate: data.heartRate,
          timestamp: data.timestamp
        });
        setLastUpdated(new Date().toISOString());
        
        // Add to history for real-time chart updates
        setHeartRateHistory(prev => {
          const newHistory = [...prev, {
            heartRate: data.heartRate,
            timestamp: data.timestamp,
            _id: Date.now().toString() // temporary ID
          }];
          // Keep only last 100 points for performance
          return newHistory.slice(-100);
        });
      }
    };

    const handleWarningUpdate = (data) => {
      if (data.patientId === user.id) {
        setWarnings(prev => [data.warning, ...prev]);
        toast.warn(
          `${data.warning.type.toUpperCase()}: ${data.warning.message}`,
          {
            autoClose: 10000,
            className: data.warning.type === 'critical' ? 'toast-critical' : 'toast-warning'
          }
        );
      }
    };

    socket.on('heartRate', handleHeartRateUpdate);
    socket.on('warning', handleWarningUpdate);

    return () => {
      socket.off('heartRate', handleHeartRateUpdate);
      socket.off('warning', handleWarningUpdate);
    };
  }, [socket, user?.id]);

  const handleConnectGoogleFit = () => {
    googleFitAPI.connectGoogleFit();
  };

  const googleFitConnected = Boolean(user?.hasGoogleFit);

  const getHeartRateStatus = (hr) => {
    if (!hr) return 'unknown';
    if (hr < 40 || hr > 150) return 'critical';
    if (hr < 50 || hr > 120) return 'warning';
    if (hr >= 60 && hr <= 100) return 'normal';
    return 'abnormal';
  };

  const refreshData = () => {
    loadDashboardData();
    toast.info('Data refreshed');
  };

  if (loading && !currentHeartRate && !heartRateHistory.length) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  const hrStatus = getHeartRateStatus(currentHeartRate?.heartRate);

  return (
    <div className="patient-dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Patient Dashboard</h1>
          <div className="connection-status">
            <span className={`status-indicator ${connected ? 'connected' : 'disconnected'}`}>
              {connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
        
        <div className="header-right">
          <span className="welcome-text">Welcome, {user?.name}</span>
          <button 
            onClick={handleConnectGoogleFit} 
            className="google-fit-btn"
          >
            {googleFitConnected ? 'Reconnect Google Fit' : 'Connect Google Fit'}
          </button>
          <button onClick={refreshData} className="refresh-btn" disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button onClick={logout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        {!user?.hasGoogleFit && (
          <div className="google-fit-notice">
            <div className="notice-icon">🔗</div>
            <div className="notice-content">
              <h3>Connect Google Fit</h3>
              <p>
                To start monitoring your heart rate, please connect your Google Fit account. 
                Make sure your Mi Band 5 is syncing with Mi Fit app and Google Fit.
              </p>
              <button onClick={handleConnectGoogleFit} className="connect-btn">
                Connect Google Fit
              </button>
            </div>
          </div>
        )}

        <div className="dashboard-grid">
          <div className={`current-hr-card ${hrStatus}`}>
            <div className="card-header">
              <h2>Current Heart Rate</h2>
              {lastUpdated && (
                <span className="last-updated">
                  Last updated: {new Date(lastUpdated).toLocaleTimeString()}
                </span>
              )}
            </div>
            
            <div className="card-body">
              {currentHeartRate ? (
                <div className="hr-display">
                  <div className="hr-main">
                    <span className="hr-value">{currentHeartRate.heartRate}</span>
                    <span className="hr-unit">bpm</span>
                  </div>
                  
                  <div className={`hr-status ${hrStatus}`}>
                    {hrStatus === 'normal' && '✓ Normal'}
                    {hrStatus === 'warning' && '⚠ Warning'}
                    {hrStatus === 'critical' && '🚨 Critical'}
                    {hrStatus === 'abnormal' && '⚡ Abnormal'}
                    {hrStatus === 'unknown' && '❓ Unknown'}
                  </div>
                  
                  <div className="hr-ranges">
                    <div className="range-item">
                      <span>Normal: 59-120 bpm</span>
                    </div>
                    <div className="range-item">
                      <span>Warning: &lt;50 or &gt;120 bpm</span>
                    </div>
                    <div className="range-item">
                      <span>Critical: &lt;40 or &gt;150 bpm</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="no-data">
                  <div className="no-data-icon">📊</div>
                  <p>No recent heart rate data</p>
                  <small>
                    {user?.hasGoogleFit 
                      ? 'Please ensure your device is syncing with Google Fit'
                      : 'Connect Google Fit to start monitoring'
                    }
                  </small>
                </div>
              )}
            </div>
          </div>

          <div className="chart-card">
            <div className="card-header">
              <h2>Heart Rate History</h2>
              <span className="data-count">
                {heartRateHistory.length} data points
              </span>
            </div>
            
            <div className="card-body">
              <HeartRateChart data={heartRateHistory} />
            </div>
          </div>

          <div className="warnings-card">
            <div className="card-header">
              <h2>Recent Warnings</h2>
              <span className="warning-count">
                {warnings.filter(w => new Date(w.timestamp) > new Date(Date.now() - 24*60*60*1000)).length} in last 24h
              </span>
            </div>
            
            <div className="card-body">
              <WarningsList warnings={warnings} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PatientDashboard;