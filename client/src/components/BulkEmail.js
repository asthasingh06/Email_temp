import React, { useState, useEffect } from 'react';
import { templatesAPI, contactsAPI, categoriesAPI, emailsAPI } from '../services/api';
import './BulkEmail.css';

const BulkEmail = () => {
  const [templates, setTemplates] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [sendMode, setSendMode] = useState('category'); // 'category' or 'individual'
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [variables, setVariables] = useState({});
  const [testEmail, setTestEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedTemplate) {
      loadTemplatePreview();
    }
  }, [selectedTemplate, variables]);

  useEffect(() => {
    if (sendMode === 'category' && selectedCategory) {
      loadContacts(selectedCategory);
    } else if (sendMode === 'individual') {
      loadContacts();
    }
  }, [sendMode, selectedCategory]);

  const loadData = async () => {
    try {
      const [templatesRes, categoriesRes] = await Promise.all([
        templatesAPI.getAll(),
        categoriesAPI.getAll()
      ]);
      setTemplates(templatesRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      showAlert('Error loading data', 'error');
    }
  };

  const loadContacts = async (categoryId = null) => {
    try {
      const response = await contactsAPI.getAll(categoryId);
      setContacts(response.data);
    } catch (error) {
      showAlert('Error loading contacts', 'error');
    }
  };

  const loadTemplatePreview = async () => {
    try {
      const template = templates.find(t => t.id === selectedTemplate);
      if (template) {
        const { subject, body } = replaceVariables(template, variables);
        setPreview({ subject, body });
      }
    } catch (error) {
      console.error('Error loading preview:', error);
    }
  };

  const replaceVariables = (template, vars) => {
    let subject = template.subject;
    let body = template.body;
    const allVars = { ...vars, firstName: 'John', lastName: 'Doe', email: 'example@email.com' };
    
    Object.keys(allVars).forEach(key => {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      subject = subject.replace(regex, allVars[key] || '');
      body = body.replace(regex, allVars[key] || '');
    });
    
    return { subject, body };
  };

  const showAlert = (message, type) => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 5000);
  };

  const handleVariableChange = (key, value) => {
    setVariables(prev => ({ ...prev, [key]: value }));
  };

  const handleContactToggle = (contactId) => {
    setSelectedContacts(prev => {
      if (prev.includes(contactId)) {
        return prev.filter(id => id !== contactId);
      } else {
        return [...prev, contactId];
      }
    });
  };

  const handleSendTest = async () => {
    if (!selectedTemplate || !testEmail) {
      showAlert('Please select a template and enter a test email', 'error');
      return;
    }

    setLoading(true);
    try {
      const template = templates.find(t => t.id === selectedTemplate);
      const result = await emailsAPI.sendTest({
        templateId: selectedTemplate,
        testEmail,
        variables
      });
      
      if (result.data.success) {
        showAlert('Test email sent successfully!', 'success');
      } else {
        showAlert(result.data.message || 'Failed to send test email', 'error');
      }
    } catch (error) {
      showAlert(error.response?.data?.error || 'Error sending test email', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSendBulk = async () => {
    if (!selectedTemplate) {
      showAlert('Please select a template', 'error');
      return;
    }

    if (sendMode === 'category' && !selectedCategory) {
      showAlert('Please select a category', 'error');
      return;
    }

    if (sendMode === 'individual' && selectedContacts.length === 0) {
      showAlert('Please select at least one contact', 'error');
      return;
    }

    if (!window.confirm(`Are you sure you want to send emails to ${sendMode === 'category' ? 'all contacts in this category' : selectedContacts.length + ' selected contacts'}?`)) {
      return;
    }

    setLoading(true);
    try {
      const payload = {
        templateId: selectedTemplate,
        variables
      };

      if (sendMode === 'category') {
        payload.categoryId = selectedCategory;
      } else {
        payload.contactIds = selectedContacts;
      }

      const result = await emailsAPI.sendBulk(payload);
      showAlert(
        `Bulk email sent! Success: ${result.data.success}, Failed: ${result.data.failed}`,
        result.data.failed > 0 ? 'error' : 'success'
      );
      
      // Reset form
      setSelectedTemplate('');
      setSelectedCategory('');
      setSelectedContacts([]);
      setVariables({});
      setPreview(null);
    } catch (error) {
      showAlert(error.response?.data?.error || 'Error sending bulk emails', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Send Bulk Email</h2>
      </div>

      {alert && (
        <div className={`alert alert-${alert.type}`}>
          {alert.message}
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); handleSendBulk(); }}>
        <div className="form-group">
          <label className="form-label">Select Template *</label>
          <select
            className="form-select"
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            required
          >
            <option value="">Choose a template...</option>
            {templates.map(template => (
              <option key={template.id} value={template.id}>
                {template.name} - {template.subject}
              </option>
            ))}
          </select>
        </div>

        {selectedTemplate && (
          <>
            <div className="form-group">
              <label className="form-label">Template Variables (Optional)</label>
              <p style={{ fontSize: '0.875rem', color: '#666', marginBottom: '1rem' }}>
                Add custom variables that will be replaced in your template. Variables like firstName, lastName, and email are automatically available for each contact.
              </p>
              {Object.keys(variables).length > 0 && (
                <div style={{ marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {Object.keys(variables).map(key => (
                    <div key={key} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <strong style={{ minWidth: '150px' }}>{key}:</strong>
                      <input
                        type="text"
                        className="form-input"
                        value={variables[key]}
                        onChange={(e) => handleVariableChange(key, e.target.value)}
                        style={{ flex: 1 }}
                        placeholder={`Value for ${key}`}
                      />
                      <button
                        type="button"
                        className="btn btn-danger btn-small"
                        onClick={() => {
                          const newVars = { ...variables };
                          delete newVars[key];
                          setVariables(newVars);
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Variable name (e.g., companyName)"
                  id="new-var-name"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const key = e.target.value.trim();
                      if (key && !variables[key] && key.match(/^[a-zA-Z][a-zA-Z0-9_]*$/)) {
                        handleVariableChange(key, '');
                        e.target.value = '';
                      } else if (variables[key]) {
                        showAlert('Variable already exists', 'error');
                      } else {
                        showAlert('Variable name must start with a letter and contain only letters, numbers, and underscores', 'error');
                      }
                    }
                  }}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    const input = document.getElementById('new-var-name');
                    const key = input.value.trim();
                    if (key && !variables[key] && key.match(/^[a-zA-Z][a-zA-Z0-9_]*$/)) {
                      handleVariableChange(key, '');
                      input.value = '';
                    } else if (variables[key]) {
                      showAlert('Variable already exists', 'error');
                    } else if (key) {
                      showAlert('Variable name must start with a letter and contain only letters, numbers, and underscores', 'error');
                    }
                  }}
                >
                  Add Variable
                </button>
              </div>
            </div>

            {preview && (
              <div className="form-group">
                <label className="form-label">Preview</label>
                <div style={{ background: '#f8f9fa', padding: '1rem', borderRadius: '6px', border: '1px solid #ddd' }}>
                  <div style={{ marginBottom: '1rem' }}>
                    <strong>Subject:</strong> {preview.subject}
                  </div>
                  <div>
                    <strong>Body:</strong>
                    <div style={{ marginTop: '0.5rem', whiteSpace: 'pre-wrap' }}>{preview.body}</div>
                  </div>
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Send Mode *</label>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="radio"
                    value="category"
                    checked={sendMode === 'category'}
                    onChange={(e) => setSendMode(e.target.value)}
                  />
                  Send to Category
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="radio"
                    value="individual"
                    checked={sendMode === 'individual'}
                    onChange={(e) => setSendMode(e.target.value)}
                  />
                  Select Individual Contacts
                </label>
              </div>
            </div>

            {sendMode === 'category' ? (
              <div className="form-group">
                <label className="form-label">Select Category *</label>
                <select
                  className="form-select"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  required
                >
                  <option value="">Choose a category...</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {selectedCategory && contacts.length > 0 && (
                  <small style={{ color: '#666', marginTop: '0.5rem', display: 'block' }}>
                    Will send to {contacts.length} contact(s) in this category
                  </small>
                )}
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label">Select Contacts *</label>
                <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '6px', padding: '0.5rem' }}>
                  {contacts.length === 0 ? (
                    <div style={{ padding: '1rem', textAlign: 'center', color: '#999' }}>
                      No contacts available
                    </div>
                  ) : (
                    contacts.map(contact => (
                      <label
                        key={contact.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.5rem',
                          cursor: 'pointer'
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={selectedContacts.includes(contact.id)}
                          onChange={() => handleContactToggle(contact.id)}
                        />
                        <span>
                          {contact.email} {contact.first_name && `(${contact.first_name} ${contact.last_name || ''})`}
                        </span>
                      </label>
                    ))
                  )}
                </div>
                {selectedContacts.length > 0 && (
                  <small style={{ color: '#666', marginTop: '0.5rem', display: 'block' }}>
                    {selectedContacts.length} contact(s) selected
                  </small>
                )}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Send Test Email (Optional)</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="email"
                  className="form-input"
                  placeholder="test@example.com"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleSendTest}
                  disabled={loading || !selectedTemplate || !testEmail}
                >
                  Send Test
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSelectedTemplate('');
                  setSelectedCategory('');
                  setSelectedContacts([]);
                  setVariables({});
                  setPreview(null);
                }}
              >
                Reset
              </button>
              <button
                type="submit"
                className="btn btn-success"
                disabled={loading}
              >
                {loading ? 'Sending...' : 'Send Bulk Email'}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
};

export default BulkEmail;

