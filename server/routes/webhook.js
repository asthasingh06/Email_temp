const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { v4: uuidv4 } = require('uuid');

// SendGrid Inbound Parse Webhook
// This endpoint receives emails sent to your domain via SendGrid Inbound Parse
router.post('/inbound', express.urlencoded({ extended: true }), (req, res) => {
  try {
    // SendGrid Inbound Parse sends emails as form data
    const {
      from,
      to,
      subject,
      text,
      html,
      headers,
      attachments,
      envelope,
      charsets,
      SPF
    } = req.body;

    // Create received email record
    const receivedEmail = {
      id: uuidv4(),
      from: from || '',
      to: to || '',
      subject: subject || '(No Subject)',
      text: text || '',
      html: html || '',
      headers: headers || '',
      attachments: attachments ? JSON.stringify(attachments) : null,
      envelope: envelope ? JSON.stringify(envelope) : null,
      received_at: new Date().toISOString(),
      read: false
    };

    // Save to database
    db.received_emails.create(receivedEmail);

    console.log('Received email:', {
      from,
      to,
      subject,
      received_at: receivedEmail.received_at
    });

    // SendGrid expects a 200 OK response
    res.status(200).send('OK');
  } catch (error) {
    console.error('Error processing inbound email:', error);
    // Still return 200 to prevent SendGrid from retrying
    res.status(200).send('Error processed');
  }
});

// Generic webhook endpoint for testing (can be used with other services)
router.post('/receive', express.json(), (req, res) => {
  try {
    const { from, to, subject, text, html } = req.body;

    if (!from || !to) {
      return res.status(400).json({ error: 'From and To fields are required' });
    }

    const receivedEmail = {
      id: uuidv4(),
      from: from,
      to: to,
      subject: subject || '(No Subject)',
      text: text || '',
      html: html || '',
      headers: null,
      attachments: null,
      envelope: null,
      received_at: new Date().toISOString(),
      read: false
    };

    db.received_emails.create(receivedEmail);

    console.log('Received email via generic webhook:', {
      from,
      to,
      subject
    });

    res.status(200).json({ 
      success: true, 
      message: 'Email received successfully',
      emailId: receivedEmail.id 
    });
  } catch (error) {
    console.error('Error processing received email:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

