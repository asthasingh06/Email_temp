import React, { useState, useEffect } from 'react';
import { templatesAPI } from '../services/api';
import './Templates.css';

const Templates = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    body: '',
    variables: ''
  });
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const response = await templatesAPI.getAll();
      setTemplates(response.data);
      setLoading(false);
    } catch (error) {
      showAlert('Error loading templates', 'error');
      setLoading(false);
    }
  };

  const showAlert = (message, type) => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 5000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTemplate) {
        await templatesAPI.update(editingTemplate.id, formData);
        showAlert('Template updated successfully', 'success');
      } else {
        await templatesAPI.create(formData);
        showAlert('Template created successfully', 'success');
      }
      setShowModal(false);
      resetForm();
      loadTemplates();
    } catch (error) {
      showAlert(error.response?.data?.error || 'Error saving template', 'error');
    }
  };

  const handleEdit = (template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      subject: template.subject,
      body: template.body,
      variables: template.variables || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this template?')) {
      try {
        await templatesAPI.delete(id);
        showAlert('Template deleted successfully', 'success');
        loadTemplates();
      } catch (error) {
        showAlert(error.response?.data?.error || 'Error deleting template', 'error');
      }
    }
  };

  const resetForm = () => {
    setFormData({ name: '', subject: '', body: '', variables: '' });
    setEditingTemplate(null);
  };

  const openNewTemplateModal = () => {
    resetForm();
    setShowModal(true);
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Email Templates</h2>
        <button className="btn btn-primary" onClick={openNewTemplateModal}>
          + New Template
        </button>
      </div>

      {alert && (
        <div className={`alert alert-${alert.type}`}>
          {alert.message}
        </div>
      )}

      {loading ? (
        <div className="empty-state">Loading templates...</div>
      ) : templates.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <p>No templates yet. Create your first template!</p>
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Subject</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {templates.map(template => (
              <tr key={template.id}>
                <td>{template.name}</td>
                <td>{template.subject}</td>
                <td>{new Date(template.created_at).toLocaleDateString()}</td>
                <td>
                  <div className="actions">
                    <button
                      className="btn btn-secondary btn-small"
                      onClick={() => handleEdit(template)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger btn-small"
                      onClick={() => handleDelete(template.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showModal && (
        <div className="modal active" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingTemplate ? 'Edit Template' : 'Create New Template'}
              </h3>
              <button className="close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Template Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Subject</label>
                <input
                  type="text"
                  name="subject"
                  className="form-input"
                  value={formData.subject}
                  onChange={handleInputChange}
                  placeholder="e.g., Welcome {{firstName}}!"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Body</label>
                <textarea
                  name="body"
                  className="form-textarea"
                  value={formData.body}
                  onChange={handleInputChange}
                  placeholder="Use {{variableName}} for dynamic content. e.g., Hello {{firstName}} {{lastName}}!"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Available Variables (comma-separated)</label>
                <input
                  type="text"
                  name="variables"
                  className="form-input"
                  value={formData.variables}
                  onChange={handleInputChange}
                  placeholder="e.g., firstName, lastName, email"
                />
                <small style={{ color: '#666', marginTop: '0.5rem', display: 'block' }}>
                  Note: firstName, lastName, and email are automatically available for contacts.
                </small>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingTemplate ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Templates;

