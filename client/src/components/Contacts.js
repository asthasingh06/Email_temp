import React, { useState, useEffect } from 'react';
import { contactsAPI, categoriesAPI } from '../services/api';
import './Contacts.css';

const Contacts = () => {
  const [contacts, setContacts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    first_name: '',
    last_name: '',
    category_id: ''
  });
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    loadContacts();
    loadCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      loadContacts(selectedCategory);
    } else {
      loadContacts();
    }
  }, [selectedCategory]);

  const loadContacts = async (categoryId = null) => {
    try {
      const response = await contactsAPI.getAll(categoryId);
      setContacts(response.data);
      setLoading(false);
    } catch (error) {
      showAlert('Error loading contacts', 'error');
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await categoriesAPI.getAll();
      setCategories(response.data);
    } catch (error) {
      console.error('Error loading categories:', error);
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
      if (editingContact) {
        await contactsAPI.update(editingContact.id, formData);
        showAlert('Contact updated successfully', 'success');
      } else {
        await contactsAPI.create(formData);
        showAlert('Contact created successfully', 'success');
      }
      setShowModal(false);
      resetForm();
      loadContacts(selectedCategory || null);
    } catch (error) {
      showAlert(error.response?.data?.error || 'Error saving contact', 'error');
    }
  };

  const handleEdit = (contact) => {
    setEditingContact(contact);
    setFormData({
      email: contact.email,
      first_name: contact.first_name || '',
      last_name: contact.last_name || '',
      category_id: contact.category_id || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      try {
        await contactsAPI.delete(id);
        showAlert('Contact deleted successfully', 'success');
        loadContacts(selectedCategory || null);
      } catch (error) {
        showAlert(error.response?.data?.error || 'Error deleting contact', 'error');
      }
    }
  };

  const resetForm = () => {
    setFormData({ email: '', first_name: '', last_name: '', category_id: '' });
    setEditingContact(null);
  };

  const openNewContactModal = () => {
    resetForm();
    setShowModal(true);
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Contacts</h2>
        <button className="btn btn-primary" onClick={openNewContactModal}>
          + New Contact
        </button>
      </div>

      {alert && (
        <div className={`alert alert-${alert.type}`}>
          {alert.message}
        </div>
      )}

      <div className="form-group" style={{ marginBottom: '1.5rem' }}>
        <label className="form-label">Filter by Category</label>
        <select
          className="form-select"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="empty-state">Loading contacts...</div>
      ) : contacts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">👤</div>
          <p>No contacts yet. Add your first contact!</p>
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Email</th>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Category</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {contacts.map(contact => (
              <tr key={contact.id}>
                <td>{contact.email}</td>
                <td>{contact.first_name || '-'}</td>
                <td>{contact.last_name || '-'}</td>
                <td>
                  {contact.category_name ? (
                    <span className="badge badge-success">{contact.category_name}</span>
                  ) : (
                    <span style={{ color: '#999' }}>Uncategorized</span>
                  )}
                </td>
                <td>
                  <div className="actions">
                    <button
                      className="btn btn-secondary btn-small"
                      onClick={() => handleEdit(contact)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger btn-small"
                      onClick={() => handleDelete(contact.id)}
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
                {editingContact ? 'Edit Contact' : 'Add New Contact'}
              </h3>
              <button className="close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input
                  type="text"
                  name="first_name"
                  className="form-input"
                  value={formData.first_name}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input
                  type="text"
                  name="last_name"
                  className="form-input"
                  value={formData.last_name}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  name="category_id"
                  className="form-select"
                  value={formData.category_id}
                  onChange={handleInputChange}
                >
                  <option value="">No Category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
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
                  {editingContact ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contacts;

