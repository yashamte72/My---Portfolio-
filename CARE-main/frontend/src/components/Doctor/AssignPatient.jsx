import React, { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { patientAPI } from '../../services/api';
import { toast } from 'react-toastify';

const AssignPatient = ({ onPatientAssigned }) => {
  const [patientEmail, setPatientEmail] = useState('');
  const { loading, callApi } = useApi();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!patientEmail.trim()) {
      toast.error('Please enter a patient email address');
      return;
    }

    try {
      const data = await callApi(
        () => patientAPI.assignPatient(patientEmail.trim()),
        `Patient ${patientEmail} assigned successfully!`,
        true
      );

      onPatientAssigned(data.patient);
      setPatientEmail('');
    } catch (error) {
      // Error already handled by useApi hook
      console.error('Failed to assign patient:', error);
    }
  };

  return (
    <form className="assign-patient-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <input
            type="email"
            placeholder="Enter patient's email address (e.g., patient@example.com)"
            value={patientEmail}
            onChange={(e) => setPatientEmail(e.target.value)}
            disabled={loading}
            className="email-input"
            required
          />
        </div>
        
        <button 
          type="submit" 
          disabled={loading || !patientEmail.trim()}
          className="assign-btn"
        >
          {loading ? (
            <>
              <span className="loading-spinner small"></span>
              Assigning...
            </>
          ) : (
            'Assign Patient'
          )}
        </button>
      </div>
      
      {/* <div className="form-help">
        <small>
          💡 The patient must be registered in the system with this email address
        </small>
      </div> */}
    </form>
  );
};

export default AssignPatient;