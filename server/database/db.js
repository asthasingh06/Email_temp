const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'data.json');

// Initialize database file if it doesn't exist
function initializeDatabase() {
  if (!fs.existsSync(dbPath)) {
    const initialData = {
      templates: [],
      contacts: [],
      categories: [],
      email_logs: [],
      received_emails: []
    };
    fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2));
    console.log('Database initialized successfully');
  }
}

// Read database
function readDB() {
  try {
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database:', error);
    return { templates: [], contacts: [], categories: [], email_logs: [], received_emails: [] };
  }
}

// Write database
function writeDB(data) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing database:', error);
    return false;
  }
}

// Database operations wrapper
const db = {
  // Templates
  templates: {
    all: () => {
      const data = readDB();
      return data.templates.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    },
    get: (id) => {
      const data = readDB();
      return data.templates.find(t => t.id === id);
    },
    create: (template) => {
      const data = readDB();
      data.templates.push(template);
      writeDB(data);
      return template;
    },
    update: (id, updates) => {
      const data = readDB();
      const index = data.templates.findIndex(t => t.id === id);
      if (index !== -1) {
        data.templates[index] = { ...data.templates[index], ...updates, updated_at: new Date().toISOString() };
        writeDB(data);
        return data.templates[index];
      }
      return null;
    },
    delete: (id) => {
      const data = readDB();
      data.templates = data.templates.filter(t => t.id !== id);
      writeDB(data);
      return true;
    }
  },

  // Contacts
  contacts: {
    all: (categoryId = null) => {
      const data = readDB();
      let contacts = data.contacts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      if (categoryId) {
        contacts = contacts.filter(c => c.category_id === categoryId);
      }
      // Join with categories
      return contacts.map(contact => {
        const category = data.categories.find(c => c.id === contact.category_id);
        return {
          ...contact,
          category_name: category ? category.name : null
        };
      });
    },
    get: (id) => {
      const data = readDB();
      const contact = data.contacts.find(c => c.id === id);
      if (!contact) return null;
      const category = data.categories.find(c => c.id === contact.category_id);
      return {
        ...contact,
        category_name: category ? category.name : null
      };
    },
    findByEmail: (email) => {
      const data = readDB();
      return data.contacts.find(c => c.email === email);
    },
    create: (contact) => {
      const data = readDB();
      data.contacts.push(contact);
      writeDB(data);
      return contact;
    },
    update: (id, updates) => {
      const data = readDB();
      const index = data.contacts.findIndex(c => c.id === id);
      if (index !== -1) {
        data.contacts[index] = { ...data.contacts[index], ...updates, updated_at: new Date().toISOString() };
        writeDB(data);
        return data.contacts[index];
      }
      return null;
    },
    delete: (id) => {
      const data = readDB();
      data.contacts = data.contacts.filter(c => c.id !== id);
      writeDB(data);
      return true;
    },
    findByIds: (ids) => {
      const data = readDB();
      return data.contacts.filter(c => ids.includes(c.id));
    },
    findByCategory: (categoryId) => {
      const data = readDB();
      return data.contacts.filter(c => c.category_id === categoryId);
    }
  },

  // Categories
  categories: {
    all: () => {
      const data = readDB();
      return data.categories.sort((a, b) => a.name.localeCompare(b.name));
    },
    get: (id) => {
      const data = readDB();
      return data.categories.find(c => c.id === id);
    },
    findByName: (name) => {
      const data = readDB();
      return data.categories.find(c => c.name === name);
    },
    create: (category) => {
      const data = readDB();
      data.categories.push(category);
      writeDB(data);
      return category;
    },
    update: (id, updates) => {
      const data = readDB();
      const index = data.categories.findIndex(c => c.id === id);
      if (index !== -1) {
        data.categories[index] = { ...data.categories[index], ...updates };
        writeDB(data);
        return data.categories[index];
      }
      return null;
    },
    delete: (id) => {
      const data = readDB();
      data.categories = data.categories.filter(c => c.id !== id);
      writeDB(data);
      return true;
    }
  },

  // Email logs
  email_logs: {
    all: (limit = 100) => {
      const data = readDB();
      return data.email_logs
        .sort((a, b) => new Date(b.sent_at) - new Date(a.sent_at))
        .slice(0, limit)
        .map(log => {
          const template = data.templates.find(t => t.id === log.template_id);
          return {
            ...log,
            template_name: template ? template.name : null
          };
        });
    },
    create: (log) => {
      const data = readDB();
      data.email_logs.push(log);
      writeDB(data);
      return log;
    }
  },

  // Received emails (Inbox)
  received_emails: {
    all: (limit = 100) => {
      const data = readDB();
      if (!data.received_emails) {
        return [];
      }
      return data.received_emails
        .sort((a, b) => new Date(b.received_at) - new Date(a.received_at))
        .slice(0, limit);
    },
    get: (id) => {
      const data = readDB();
      if (!data.received_emails) {
        return null;
      }
      return data.received_emails.find(e => e.id === id);
    },
    create: (email) => {
      const data = readDB();
      if (!data.received_emails) {
        data.received_emails = [];
      }
      data.received_emails.push(email);
      writeDB(data);
      return email;
    },
    delete: (id) => {
      const data = readDB();
      if (!data.received_emails) {
        return false;
      }
      data.received_emails = data.received_emails.filter(e => e.id !== id);
      writeDB(data);
      return true;
    },
    markAsRead: (id) => {
      const data = readDB();
      if (!data.received_emails) {
        return null;
      }
      const email = data.received_emails.find(e => e.id === id);
      if (email) {
        email.read = true;
        writeDB(data);
        return email;
      }
      return null;
    },
    getUnreadCount: () => {
      const data = readDB();
      if (!data.received_emails) {
        return 0;
      }
      return data.received_emails.filter(e => !e.read).length;
    }
  }
};

// SQL-like prepare interface for compatibility
db.prepare = (query) => {
  return {
    all: (...params) => {
      // Simple query parser for common cases
      if (query.includes('SELECT') && query.includes('FROM templates')) {
        let results = db.templates.all();
        if (query.includes('ORDER BY created_at DESC')) {
          // Already sorted
        }
        return results;
      }
      if (query.includes('SELECT') && query.includes('FROM contacts')) {
        if (query.includes('WHERE category_id = ?')) {
          return db.contacts.all(params[0]);
        }
        if (query.includes('WHERE id IN')) {
          // Extract IDs from params array
          const ids = params;
          return db.contacts.findByIds(ids);
        }
        if (query.includes('email, first_name, last_name')) {
          // Return only these fields
          const allContacts = params.length > 0 && query.includes('WHERE id IN') 
            ? db.contacts.findByIds(params)
            : query.includes('WHERE category_id = ?')
            ? db.contacts.all(params[0])
            : db.contacts.all();
          return allContacts.map(c => ({
            email: c.email,
            first_name: c.first_name,
            last_name: c.last_name
          }));
        }
        return db.contacts.all();
      }
      if (query.includes('SELECT') && query.includes('FROM categories')) {
        return db.categories.all();
      }
      if (query.includes('SELECT') && query.includes('FROM email_logs')) {
        return db.email_logs.all();
      }
      return [];
    },
    get: (...params) => {
      if (query.includes('SELECT') && query.includes('WHERE id = ?')) {
        if (query.includes('FROM templates')) {
          return db.templates.get(params[0]);
        }
        if (query.includes('FROM contacts')) {
          return db.contacts.get(params[0]);
        }
        if (query.includes('FROM categories')) {
          return db.categories.get(params[0]);
        }
      }
      if (query.includes('WHERE email = ?')) {
        return db.contacts.findByEmail(params[0]);
      }
      if (query.includes('WHERE name = ?')) {
        return db.categories.findByName(params[0]);
      }
      return null;
    },
    run: (...params) => {
      if (query.includes('INSERT INTO templates')) {
        const id = params[0];
        const template = {
          id,
          name: params[1],
          subject: params[2],
          body: params[3],
          variables: params[4],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        db.templates.create(template);
        return { lastInsertRowid: 0 };
      }
      if (query.includes('INSERT INTO contacts')) {
        const contact = {
          id: params[0],
          email: params[1],
          first_name: params[2],
          last_name: params[3],
          category_id: params[4],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        db.contacts.create(contact);
        return { lastInsertRowid: 0 };
      }
      if (query.includes('INSERT INTO categories')) {
        const category = {
          id: params[0],
          name: params[1],
          description: params[2],
          created_at: new Date().toISOString()
        };
        db.categories.create(category);
        return { lastInsertRowid: 0 };
      }
      if (query.includes('INSERT INTO email_logs')) {
        const log = {
          id: params[0],
          template_id: params[1],
          recipient_email: params[2],
          subject: params[3],
          status: params[4],
          sent_at: params[5] || new Date().toISOString(),
          error_message: params[6]
        };
        db.email_logs.create(log);
        return { lastInsertRowid: 0 };
      }
      if (query.includes('UPDATE templates')) {
        const id = params[4];
        const updates = {
          name: params[0],
          subject: params[1],
          body: params[2],
          variables: params[3]
        };
        db.templates.update(id, updates);
        return { changes: 1 };
      }
      if (query.includes('UPDATE contacts')) {
        const id = params[4];
        const updates = {
          email: params[0],
          first_name: params[1],
          last_name: params[2],
          category_id: params[3]
        };
        db.contacts.update(id, updates);
        return { changes: 1 };
      }
      if (query.includes('UPDATE categories')) {
        const id = params[2];
        const updates = {
          name: params[0],
          description: params[1]
        };
        db.categories.update(id, updates);
        return { changes: 1 };
      }
      if (query.includes('DELETE FROM')) {
        const id = params[0];
        if (query.includes('templates')) {
          db.templates.delete(id);
        } else if (query.includes('contacts')) {
          db.contacts.delete(id);
        } else if (query.includes('categories')) {
          db.categories.delete(id);
        }
        return { changes: 1 };
      }
      return { changes: 0 };
    }
  };
};

db.exec = (query) => {
  // For CREATE TABLE statements, just initialize
  if (query.includes('CREATE TABLE')) {
    initializeDatabase();
  }
};

// Initialize on load
initializeDatabase();

module.exports = db;
