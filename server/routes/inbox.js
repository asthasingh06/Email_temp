const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get all received emails (inbox)
router.get('/', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const emails = db.received_emails.all(limit);
    res.json(emails);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get a single received email
router.get('/:id', (req, res) => {
  try {
    const email = db.received_emails.get(req.params.id);
    if (!email) {
      return res.status(404).json({ error: 'Email not found' });
    }
    res.json(email);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark email as read
router.put('/:id/read', (req, res) => {
  try {
    const email = db.received_emails.markAsRead(req.params.id);
    if (!email) {
      return res.status(404).json({ error: 'Email not found' });
    }
    res.json(email);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a received email
router.delete('/:id', (req, res) => {
  try {
    const email = db.received_emails.get(req.params.id);
    if (!email) {
      return res.status(404).json({ error: 'Email not found' });
    }
    db.received_emails.delete(req.params.id);
    res.json({ message: 'Email deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get unread count
router.get('/stats/unread', (req, res) => {
  try {
    const count = db.received_emails.getUnreadCount();
    res.json({ unreadCount: count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

