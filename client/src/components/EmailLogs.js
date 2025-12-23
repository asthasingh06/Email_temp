import React, { useState, useEffect } from 'react';
import { emailsAPI } from '../services/api';
import './EmailLogs.css';

const EmailLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      const response = await emailsAPI.getLogs();
      setLogs(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading logs:', error);
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Email Logs</h2>
        <button className="btn btn-secondary btn-small" onClick={loadLogs}>
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="empty-state">Loading logs...</div>
      ) : logs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <p>No email logs yet.</p>
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Template</th>
              <th>Recipient</th>
              <th>Subject</th>
              <th>Status</th>
              <th>Sent At</th>
              <th>Error</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => (
              <tr key={log.id}>
                <td>{log.template_name || 'N/A'}</td>
                <td>{log.recipient_email}</td>
                <td>{log.subject}</td>
                <td>
                  {log.status === 'sent' ? (
                    <span className="badge badge-success">Sent</span>
                  ) : (
                    <span className="badge badge-danger">Failed</span>
                  )}
                </td>
                <td>{new Date(log.sent_at).toLocaleString()}</td>
                <td>{log.error_message || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default EmailLogs;

