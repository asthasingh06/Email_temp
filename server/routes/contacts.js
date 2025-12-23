const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { v4: uuidv4 } = require('uuid');

// Get all contacts with category information
router.get('/', (req, res) => {
  try {
    const categoryId = req.query.categoryId;
    const contacts = db.contacts.all(categoryId || null);
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get a single contact by ID
router.get('/:id', (req, res) => {
  try {
    const contact = db.contacts.get(req.params.id);
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }
    res.json(contact);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a new contact
router.post('/', (req, res) => {
  try {
    const { email, first_name, last_name, category_id } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Check if email already exists
    const existing = db.contacts.findByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'Contact with this email already exists' });
    }

    const id = uuidv4();
    const contact = db.contacts.create({
      id,
      email,
      first_name: first_name || null,
      last_name: last_name || null,
      category_id: category_id || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    
    const contactWithCategory = db.contacts.get(id);
    
    res.status(201).json(contactWithCategory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update a contact
router.put('/:id', (req, res) => {
  try {
    const { email, first_name, last_name, category_id } = req.body;
    
    const contact = db.contacts.get(req.params.id);
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    // Check if email is being changed and if it already exists
    if (email && email !== contact.email) {
      const existing = db.contacts.findByEmail(email);
      if (existing) {
        return res.status(400).json({ error: 'Contact with this email already exists' });
      }
    }

    const updatedContact = db.contacts.update(req.params.id, {
      email: email || contact.email,
      first_name: first_name !== undefined ? first_name : contact.first_name,
      last_name: last_name !== undefined ? last_name : contact.last_name,
      category_id: category_id !== undefined ? category_id : contact.category_id
    });
    
    const contactWithCategory = db.contacts.get(req.params.id);
    
    res.json(contactWithCategory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a contact
router.delete('/:id', (req, res) => {
  try {
    const contact = db.contacts.get(req.params.id);
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    db.contacts.delete(req.params.id);
    res.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

