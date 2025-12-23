const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { v4: uuidv4 } = require('uuid');
const emailService = require('../services/emailService');

// Send bulk emails
router.post('/send-bulk', async (req, res) => {
  try {
    const { templateId, contactIds, categoryId, variables } = req.body;

    if (!templateId) {
      return res.status(400).json({ error: 'Template ID is required' });
    }

    // Get template
    const template = db.templates.get(templateId);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Get recipients
    let recipients = [];
    if (contactIds && contactIds.length > 0) {
      // Get specific contacts
      recipients = db.contacts.findByIds(contactIds);
    } else if (categoryId) {
      // Get all contacts in category
      recipients = db.contacts.findByCategory(categoryId);
    } else {
      return res.status(400).json({ error: 'Either contactIds or categoryId must be provided' });
    }

    if (recipients.length === 0) {
      return res.status(400).json({ error: 'No recipients found' });
    }

    // Prepare recipients with variables
    const recipientsWithVariables = recipients.map(recipient => ({
      email: recipient.email,
      variables: {
        ...variables,
        firstName: recipient.first_name || '',
        lastName: recipient.last_name || '',
        email: recipient.email
      }
    }));

    // Send emails
    const results = await emailService.sendBulkEmails(
      recipientsWithVariables,
      template,
      variables || {}
    );

    // Log email sends
    results.forEach((result, index) => {
      const recipient = recipientsWithVariables[index];
      const { subject } = emailService.replaceTemplateVariables(template, recipient.variables || {});
      db.email_logs.create({
        id: uuidv4(),
        template_id: templateId,
        recipient_email: result.email,
        subject,
        status: result.success ? 'sent' : 'failed',
        sent_at: new Date().toISOString(),
        error_message: result.success ? null : result.message
      });
    });

    const successCount = results.filter(r => r.success).length;
    const failureCount = results.filter(r => !r.success).length;

    res.json({
      message: `Bulk email sending completed`,
      total: results.length,
      success: successCount,
      failed: failureCount,
      results: results
    });
  } catch (error) {
    console.error('Error sending bulk emails:', error);
    res.status(500).json({ error: error.message });
  }
});

// Send a test email
router.post('/send-test', async (req, res) => {
  try {
    const { templateId, testEmail, variables } = req.body;

    if (!templateId || !testEmail) {
      return res.status(400).json({ error: 'Template ID and test email are required' });
    }

    const template = db.templates.get(templateId);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    const { subject, body } = emailService.replaceTemplateVariables(template, variables || {});
    const result = await emailService.sendEmail(testEmail, subject, body);

    // Log the test email
    db.email_logs.create({
      id: uuidv4(),
      template_id: templateId,
      recipient_email: testEmail,
      subject,
      status: result.success ? 'sent' : 'failed',
      sent_at: new Date().toISOString(),
      error_message: result.success ? null : result.message
    });

    res.json(result);
  } catch (error) {
    console.error('Error sending test email:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get email logs
router.get('/logs', (req, res) => {
  try {
    const logs = db.email_logs.all(100);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

