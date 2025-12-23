import React, { useState, useEffect } from 'react';
import { inboxAPI } from '../services/api';
import './Inbox.css';

const Inbox = () => {
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    loadEmails();
    loadUnreadCount();
    // Refresh every 30 seconds
    const interval = setInterval(() => {
      loadEmails();
      loadUnreadCount();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadEmails = async () => {
    try {
      const response = await inboxAPI.getAll(100);
      setEmails(response.data);
      setLoading(false);
    } catch (error) {
      showAlert('Error loading emails', 'error');
      setLoading(false);
    }
  };

  const loadUnreadCount = async () => {
    try {
      const response = await inboxAPI.getUnreadCount();
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Error loading unread count:', error);
    }
  };

  const showAlert = (message, type) => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 5000);
  };

  const handleEmailClick = async (email) => {
    setSelectedEmail(email);
    if (!email.read) {
      try {
        await inboxAPI.markAsRead(email.id);
        email.read = true;
        setEmails(emails.map(e => e.id === email.id ? email : e));
        loadUnreadCount();
      } catch (error) {
        console.error('Error marking email as read:', error);
      }
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this email?')) {
      try {
        await inboxAPI.delete(id);
        showAlert('Email deleted successfully', 'success');
        setEmails(emails.filter(e => e.id !== id));
        if (selectedEmail && selectedEmail.id === id) {
          setSelectedEmail(null);
        }
        loadUnreadCount();
      } catch (error) {
        showAlert(error.response?.data?.error || 'Error deleting email', 'error');
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="inbox-container">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            📥 Inbox {unreadCount > 0 && <span className="badge badge-danger">{unreadCount}</span>}
          </h2>
          <button className="btn btn-secondary btn-small" onClick={loadEmails}>
            Refresh
          </button>
        </div>

        {alert && (
          <div className={`alert alert-${alert.type}`}>
            {alert.message}
          </div>
        )}

        {loading ? (
          <div className="empty-state">Loading emails...</div>
        ) : emails.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <p>No emails yet. Emails will appear here when received.</p>
            <div style={{ marginTop: '1rem', padding: '1rem', background: '#f8f9fa', borderRadius: '6px', fontSize: '0.875rem' }}>
              <strong>Setup Instructions:</strong>
              <ol style={{ marginTop: '0.5rem', paddingLeft: '1.5rem' }}>
                <li>Configure SendGrid Inbound Parse webhook</li>
                <li>Point it to: <code>http://your-domain.com/webhook/inbound</code></li>
                <li>Or use the test endpoint: <code>POST /webhook/receive</code></li>
              </ol>
            </div>
          </div>
        ) : (
          <div className="inbox-layout">
            <div className="inbox-list">
              {emails.map(email => (
                <div
                  key={email.id}
                  className={`inbox-item ${!email.read ? 'unread' : ''} ${selectedEmail?.id === email.id ? 'selected' : ''}`}
                  onClick={() => handleEmailClick(email)}
                >
                  <div className="inbox-item-header">
                    <span className="inbox-item-from">{email.from}</span>
                    <span className="inbox-item-date">{formatDate(email.received_at)}</span>
                  </div>
                  <div className="inbox-item-subject">{email.subject}</div>
                  <div className="inbox-item-preview">
                    {email.text ? email.text.substring(0, 100) : email.html ? email.html.substring(0, 100).replace(/<[^>]*>/g, '') : ''}...
                  </div>
                  {!email.read && <span className="unread-indicator"></span>}
                </div>
              ))}
            </div>

            <div className="inbox-content">
              {selectedEmail ? (
                <div className="email-view">
                  <div className="email-view-header">
                    <div>
                      <div className="email-view-subject">{selectedEmail.subject}</div>
                      <div className="email-view-meta">
                        <div><strong>From:</strong> {selectedEmail.from}</div>
                        <div><strong>To:</strong> {selectedEmail.to}</div>
                        <div><strong>Date:</strong> {new Date(selectedEmail.received_at).toLocaleString()}</div>
                      </div>
                    </div>
                    <button
                      className="btn btn-danger btn-small"
                      onClick={() => handleDelete(selectedEmail.id)}
                    >
                      Delete
                    </button>
                  </div>
                  <div className="email-view-body">
                    {selectedEmail.html ? (
                      <div dangerouslySetInnerHTML={{ __html: selectedEmail.html }} />
                    ) : (
                      <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{selectedEmail.text}</pre>
                    )}
                  </div>
                </div>
              ) : (
                <div className="empty-state" style={{ padding: '3rem' }}>
                  <div className="empty-state-icon">📧</div>
                  <p>Select an email to view</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Inbox;

