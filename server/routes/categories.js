const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { v4: uuidv4 } = require('uuid');

// Get all categories
router.get('/', (req, res) => {
  try {
    const categories = db.categories.all();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get a single category by ID
router.get('/:id', (req, res) => {
  try {
    const category = db.categories.get(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a new category
router.post('/', (req, res) => {
  try {
    const { name, description } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Category name is required' });
    }

    // Check if category already exists
    const existing = db.categories.findByName(name);
    if (existing) {
      return res.status(400).json({ error: 'Category with this name already exists' });
    }

    const id = uuidv4();
    const category = db.categories.create({
      id,
      name,
      description: description || null,
      created_at: new Date().toISOString()
    });
    
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update a category
router.put('/:id', (req, res) => {
  try {
    const { name, description } = req.body;
    
    const category = db.categories.get(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    // Check if new name already exists (if name is being changed)
    if (name && name !== category.name) {
      const existing = db.categories.findByName(name);
      if (existing) {
        return res.status(400).json({ error: 'Category with this name already exists' });
      }
    }

    const updatedCategory = db.categories.update(req.params.id, {
      name: name || category.name,
      description: description !== undefined ? description : category.description
    });
    
    res.json(updatedCategory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a category
router.delete('/:id', (req, res) => {
  try {
    const category = db.categories.get(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    db.categories.delete(req.params.id);
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

