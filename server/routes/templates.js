const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { v4: uuidv4 } = require('uuid');

// Get all templates
router.get('/', (req, res) => {
  try {
    const templates = db.templates.all();
    res.json(templates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get a single template by ID
router.get('/:id', (req, res) => {
  try {
    const template = db.templates.get(req.params.id);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    res.json(template);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a new template
router.post('/', (req, res) => {
  try {
    const { name, subject, body, variables } = req.body;
    
    if (!name || !subject || !body) {
      return res.status(400).json({ error: 'Name, subject, and body are required' });
    }

    const id = uuidv4();
    const variablesJson = variables ? JSON.stringify(variables) : null;

    const template = db.templates.create({
      id,
      name,
      subject,
      body,
      variables: variablesJson,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    
    res.status(201).json(template);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update a template
router.put('/:id', (req, res) => {
  try {
    const { name, subject, body, variables } = req.body;
    
    const template = db.templates.get(req.params.id);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    const variablesJson = variables ? JSON.stringify(variables) : template.variables;

    const updatedTemplate = db.templates.update(req.params.id, {
      name: name || template.name,
      subject: subject || template.subject,
      body: body || template.body,
      variables: variablesJson
    });
    
    res.json(updatedTemplate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a template
router.delete('/:id', (req, res) => {
  try {
    const template = db.templates.get(req.params.id);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    db.templates.delete(req.params.id);
    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

