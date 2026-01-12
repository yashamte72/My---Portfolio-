import React, { useState } from 'react';

const WarningsList = ({ warnings }) => {
  const [showAll, setShowAll] = useState(false);
  
  const displayWarnings = showAll ? warnings : warnings.slice(0, 5);

  if (!warnings || warnings.length === 0) {
    return (
      <div className="warnings-empty">
        <div className="empty-icon">✅</div>
        <p>No warnings</p>
        <small>All heart rate readings are within normal ranges</small>
      </div>
    );
  }

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now - time;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <div className="warnings-list">
      <div className="warnings-summary">
        <div className="summary-stats">
          <div className="stat-item">
            <span className="stat-value">{warnings.length}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat-item">
            <span className="stat-value critical">
              {warnings.filter(w => w.type === 'critical').length}
            </span>
            <span className="stat-label">Critical</span>
          </div>
          <div className="stat-item">
            <span className="stat-value warning">
              {warnings.filter(w => w.type === 'warning').length}
            </span>
            <span className="stat-label">Warning</span>
          </div>
        </div>
      </div>

      <div className="warnings-items">
        {displayWarnings.map((warning) => (
          <div key={warning._id} className={`warning-item ${warning.type}`}>
            <div className="warning-header">
              <div className="warning-type-badge">
                <span className={`badge ${warning.type}`}>
                  {warning.type === 'critical' ? '🚨' : '⚠️'} 
                  {warning.type.toUpperCase()}
                </span>
              </div>
              
              <div className="warning-time">
                <span className="time-ago">{formatTimeAgo(warning.timestamp)}</span>
                <span className="time-full">
                  {new Date(warning.timestamp).toLocaleString()}
                </span>
              </div>
            </div>
            
            <div className="warning-content">
              <p className="warning-message">{warning.message}</p>
              <div className="warning-details">
                <span className="heart-rate">
                  Heart Rate: <strong>{warning.heartRate} bpm</strong>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {warnings.length > 5 && (
        <div className="warnings-footer">
          <button 
            onClick={() => setShowAll(!showAll)}
            className="show-more-btn"
          >
            {showAll ? 'Show Less' : `Show All ${warnings.length} Warnings`}
          </button>
        </div>
      )}
    </div>
  );
};

export default WarningsList;