const express = require('express');
const cors = require('cors');
const multer = require('multer');
const bcrypt = require('bcrypt');
const sqlite3 = require('sqlite3').verbose();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Increased limit for base64 images

// SQLite database setup
const db = new sqlite3.Database('food_ordering.db', (err) => {
  if (err) {
    console.error('Failed to connect to SQLite:', err.message, err.stack);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Initialize database tables
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      role TEXT NOT NULL
    )
  `, (err) => {
    if (err) console.error('Error creating users table:', err.message, err.stack);
  });

  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      is_hidden BOOLEAN NOT NULL DEFAULT FALSE
    )
  `, (err) => {
    if (err) console.error('Error creating categories table:', err.message, err.stack);
  });

  db.run(`
    CREATE TABLE IF NOT EXISTS menu (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      image_base64 TEXT,
      category_id INTEGER,
      is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    )
  `, (err) => {
    if (err) console.error('Error creating menu table:', err.message, err.stack);
  });

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_id INTEGER NOT NULL,
      user_id INTEGER,
      items TEXT NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL,
      transaction_id TEXT,
      transaction_date TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `, (err) => {
    if (err) console.error('Error creating orders table:', err.message, err.stack);
  });

  db.run(`
    CREATE TABLE IF NOT EXISTS banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      image_base64 TEXT,
      discount TEXT
    )
  `, (err) => {
    if (err) console.error('Error creating banners table:', err.message, err.stack);
  });
});

// Initialize admin user
const initializeAdminUser = async () => {
  try {
    const adminPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    db.get('SELECT username FROM users WHERE username = ?', ['admin'], (err, row) => {
      if (err) {
        console.error('Error checking admin user:', err.message, err.stack);
        return;
      }
      if (!row) {
        db.run(
          'INSERT INTO users (username, password, email, phone, role) VALUES (?, ?, ?, ?, ?)',
          ['admin', hashedPassword, 'admin@example.com', '', 'admin'],
          (err) => {
            if (err) {
              console.error('Error initializing admin user:', err.message, err.stack);
            } else {
              console.log('Admin user initialized: { username: "admin", role: "admin" }');
            }
          }
        );
      } else {
        console.log('Admin user already exists');
      }
    });
  } catch (err) {
    console.error('Failed to hash admin password:', err.message, err.stack);
  }
};

// Initialize default kitchen staff user
const initializeKitchenStaffUser = async () => {
  try {
    const staffPassword = 'kitchen123';
    const hashedPassword = await bcrypt.hash(staffPassword, 10);
    db.get('SELECT username FROM users WHERE username = ?', ['kitchen'], (err, row) => {
      if (err) {
        console.error('Error checking kitchen staff user:', err.message, err.stack);
        return;
      }
      if (!row) {
        db.run(
          'INSERT INTO users (username, password, email, phone, role) VALUES (?, ?, ?, ?, ?)',
          ['kitchen', hashedPassword, 'kitchen@example.com', '', 'kitchen_staff'],
          (err) => {
            if (err) {
              console.error('Error initializing kitchen staff user:', err.message, err.stack);
            } else {
              console.log('Kitchen staff user initialized: { username: "kitchen", role: "kitchen_staff" }');
            }
          }
        );
      } else {
        console.log('Kitchen staff user already exists');
      }
    });
  } catch (err) {
    console.error('Failed to hash kitchen staff password:', err.message, err.stack);
  }
};

// Initialize default categories
const initializeCategories = () => {
  db.get('SELECT COUNT(*) AS count FROM categories', (err, row) => {
    if (err) {
      console.error('Error checking categories:', err.message, err.stack);
      return;
    }
    if (row.count === 0) {
      const defaultCategories = [
        { name: 'Main Course', is_hidden: false },
        { name: 'Beverages', is_hidden: false },
        { name: 'Desserts', is_hidden: false },
        { name: 'Appetizers', is_hidden: false },
        { name: 'Others', is_hidden: false }
      ];
      const stmt = db.prepare('INSERT INTO categories (name, is_hidden) VALUES (?, ?)');
      defaultCategories.forEach((cat) => stmt.run(cat.name, cat.is_hidden ? 1 : 0));
      stmt.finalize((err) => {
        if (err) console.error('Error initializing categories:', err.message, err.stack);
        else console.log('Default categories initialized');
      });
    }
  });
};

// Initialize default menu item if empty
const initializeMenu = () => {
  db.get('SELECT COUNT(*) AS count FROM menu', (err, row) => {
    if (err) {
      console.error('Error checking menu:', err.message, err.stack);
      return;
    }
    if (row.count === 0) {
      db.get('SELECT id FROM categories WHERE name = ?', ['Main Course'], (err, row) => {
        if (err || !row) {
          console.error('Error finding Main Course category:', err?.message, err?.stack);
          return;
        }
        db.run(
          'INSERT INTO menu (name, description, price, image_base64, category_id, is_hidden) VALUES (?, ?, ?, ?, ?, ?)',
          ['Margherita Pizza', 'Classic pizza with tomato and mozzarella', 13.99, '', row.id, 0],
          (err) => {
            if (err) {
              console.error('Error initializing menu:', err.message, err.stack);
            } else {
              console.log('Default menu item initialized');
            }
          }
        );
      });
    }
  });
};

// Initialize default banner if empty
const initializeBanners = () => {
  db.get('SELECT COUNT(*) AS count FROM banners', (err, row) => {
    if (err) {
      console.error('Error checking banners:', err.message, err.stack);
      return;
    }
    if (row.count === 0) {
      db.run(
        'INSERT INTO banners (title, description, image_base64, discount) VALUES (?, ?, ?, ?)',
        ['Welcome Offer', 'Get started with our delicious menu!', '', '10% Off'],
        (err) => {
          if (err) {
            console.error('Error initializing banner:', err.message, err.stack);
          } else {
            console.log('Default banner initialized');
          }
        }
      );
    }
  });
};

// Run initializations
initializeAdminUser();
initializeKitchenStaffUser();
initializeCategories();
initializeMenu();
initializeBanners();

// Multer setup for image upload
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// Middleware to check authentication
const authenticate = (req, res, next) => {
  const userId = req.headers['x-user-id'];
  if (userId) {
    req.userId = parseInt(userId);
  }
  next();
};

// Banners endpoint
app.get('/api/banners', (req, res) => {
  db.all(
    'SELECT id, title, description, image_base64, discount FROM banners',
    [],
    (err, rows) => {
      if (err) {
        console.error('Error fetching banners:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to fetch banners', details: err.message });
      }
      console.log('Banners fetched:', rows.length);
      res.json(
        rows.map((row) => ({
          ...row,
          description: row.description || '',
          image_base64: row.image_base64 || null,
        }))
      );
    }
  );
});

// Categories endpoints
app.get('/api/categories', authenticate, (req, res) => {
  const userId = req.userId;
  let query = 'SELECT id, name, is_hidden FROM categories';
  const params = [];

  if (userId) {
    db.get('SELECT role FROM users WHERE id = ?', [userId], (err, user) => {
      if (err) {
        console.error('Error checking user role:', err.message, err.stack);
        return res.status(500).json({ error: 'Database error', details: err.message });
      }
      if (!user || user.role !== 'admin') {
        query += ' WHERE is_hidden = 0';
      }
      db.all(query, params, (err, rows) => {
        if (err) {
          console.error('Error fetching categories:', err.message, err.stack);
          return res.status(500).json({ error: 'Failed to fetch categories', details: err.message });
        }
        console.log('Categories fetched:', rows.length);
        res.json(rows);
      });
    });
  } else {
    query += ' WHERE is_hidden = 0';
    db.all(query, params, (err, rows) => {
      if (err) {
        console.error('Error fetching categories:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to fetch categories', details: err.message });
      }
      console.log('Categories fetched:', rows.length);
      res.json(rows);
    });
  }
});

app.post('/api/categories', authenticate, (req, res) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  db.get('SELECT role FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) {
      console.error('Error checking user role:', err.message, err.stack);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const { name, is_hidden } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Category name is required' });
    }
    db.run(
      'INSERT INTO categories (name, is_hidden) VALUES (?, ?)',
      [name, is_hidden ? 1 : 0],
      function (err) {
        if (err) {
          console.error('Error adding category:', err.message, err.stack);
          return res.status(500).json({ error: 'Failed to add category', details: err.message });
        }
        console.log('Category added:', { id: this.lastID, name, is_hidden });
        res.json({ id: this.lastID, name, is_hidden: !!is_hidden });
      }
    );
  });
});

app.put('/api/categories/:id', authenticate, (req, res) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  db.get('SELECT role FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) {
      console.error('Error checking user role:', err.message, err.stack);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const id = parseInt(req.params.id);
    const { name, is_hidden } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Category name is required' });
    }
    db.get('SELECT * FROM categories WHERE id = ?', [id], (err, row) => {
      if (err) {
        console.error('Error fetching category:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to update category', details: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Category not found' });
      }
      db.run(
        'UPDATE categories SET name = ?, is_hidden = ? WHERE id = ?',
        [name, is_hidden ? 1 : 0, id],
        (err) => {
          if (err) {
            console.error('Error updating category:', err.message, err.stack);
            return res.status(500).json({ error: 'Failed to update category', details: err.message });
          }
          console.log('Category updated:', { id, name, is_hidden });
          res.json({ id, name, is_hidden: !!is_hidden });
        }
      );
    });
  });
});

app.delete('/api/categories/:id', authenticate, (req, res) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  db.get('SELECT role FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) {
      console.error('Error checking user role:', err.message, err.stack);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const id = parseInt(req.params.id);
    db.get('SELECT COUNT(*) AS count FROM menu WHERE category_id = ?', [id], (err, row) => {
      if (err) {
        console.error('Error checking category usage:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to delete category', details: err.message });
      }
      if (row.count > 0) {
        return res.status(400).json({ error: 'Cannot delete category with associated menu items' });
      }
      db.get('SELECT * FROM categories WHERE id = ?', [id], (err, row) => {
        if (err) {
          console.error('Error fetching category:', err.message, err.stack);
          return res.status(500).json({ error: 'Failed to delete category', details: err.message });
        }
        if (!row) {
          return res.status(404).json({ error: 'Category not found' });
        }
        db.run('DELETE FROM categories WHERE id = ?', [id], (err) => {
          if (err) {
            console.error('Error deleting category:', err.message, err.stack);
            return res.status(500).json({ error: 'Failed to delete category', details: err.message });
          }
          console.log('Category deleted:', { id });
          res.json({ message: 'Category deleted' });
        });
      });
    });
  });
});

// Signup endpoint
app.post('/api/signup', async (req, res) => {
  const { username, password, email, phone } = req.body;
  console.log('Signup request:', { username, email, phone });
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }
  try {
    db.get('SELECT username FROM users WHERE username = ?', [username], async (err, row) => {
      if (err) {
        console.error('Signup error:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to create user', details: err.message });
      }
      if (row) {
        return res.status(400).json({ error: 'Username already exists' });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      db.run(
        'INSERT INTO users (username, password, email, phone, role) VALUES (?, ?, ?, ?, ?)',
        [username, hashedPassword, email || '', phone || '', 'customer'],
        function (err) {
          if (err) {
            console.error('Signup error:', err.message, err.stack);
            return res.status(500).json({ error: 'Failed to create user', details: err.message });
          }
          console.log('User created:', { username, role: 'customer', id: this.lastID });
          res.json({ message: 'Signup successful', userId: this.lastID });
        }
      );
    });
  } catch (err) {
    console.error('Signup error:', err.message, err.stack);
    res.status(500).json({ error: 'Failed to create user', details: err.message });
  }
});

// Login endpoint
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  console.log('Login request:', { username });
  if (!username || !password) {
    console.log('Missing credentials');
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  try {
    db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
      if (err) {
        console.error('Login error:', err.message, err.stack);
        return res.status(500).json({ error: 'Login failed', details: err.message });
      }
      if (!user) {
        console.log('User not found:', username);
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      const match = await bcrypt.compare(password, user.password);
      if (match) {
        console.log('Login successful:', { username, role: user.role, id: user.id });
        res.json({ 
          message: 'Login successful', 
          role: user.role, 
          userId: user.id, 
          username: user.username, 
          email: user.email, 
          phone: user.phone || ''
        });
      } else {
        console.log('Password mismatch:', username);
        res.status(401).json({ error: 'Invalid credentials' });
      }
    });
  } catch (err) {
    console.error('Login error:', err.message, err.stack);
    res.status(500).json({ error: 'Login failed', details: err.message });
  }
});

// Menu endpoints
app.get('/api/menu', (req, res) => {
  const userId = req.get('x-user-id');
  if (userId) {
    db.get('SELECT role FROM users WHERE id = ?', [userId], (err, user) => {
      if (err) {
        console.error('Error checking user role:', err.message, err.stack);
        return res.status(500).json({ error: 'Database error', details: err.message });
      }
      const query = user && user.role === 'admin'
        ? `SELECT m.*, c.name as category
           FROM menu m
           LEFT JOIN categories c ON m.category_id = c.id`
        : `SELECT m.*, c.name as category
           FROM menu m
           LEFT JOIN categories c ON m.category_id = c.id
           WHERE m.is_hidden = 0 AND (c.is_hidden = 0 OR c.is_hidden IS NULL)`;
      db.all(query, [], (err, rows) => {
        if (err) {
          console.error('Error fetching menu:', err.message, err.stack);
          return res.status(500).json({ error: 'Failed to fetch menu', details: err.message });
        }
        res.json(
          rows.map((row) => ({
            ...row,
            description: row.description || '',
            category: row.category || 'Others',
            is_hidden: !!row.is_hidden,
            image_base64: row.image_base64 || null,
          }))
        );
      });
    });
  } else {
    db.all(
      `SELECT m.*, c.name as category
       FROM menu m
       LEFT JOIN categories c ON m.category_id = c.id
       WHERE m.is_hidden = 0 AND (c.is_hidden = 0 OR c.is_hidden IS NULL)`,
      [], (err, rows) => {
        if (err) {
          console.error('Error fetching menu:', err.message, err.stack);
          return res.status(500).json({ error: 'Failed to fetch menu', details: err.message });
        }
        res.json(
          rows.map((row) => ({
            ...row,
            description: row.description || '',
            category: row.category || 'Others',
            is_hidden: !!row.is_hidden,
            image_base64: row.image_base64 || null,
          }))
        );
      }
    );
  }
});

app.post('/api/menu', authenticate, upload.single('image'), async (req, res) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  db.get('SELECT role FROM users WHERE id = ?', [userId], async (err, user) => {
    if (err) {
      console.error('Error checking user role:', err.message, err.stack);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const { name, description, price, category_id, is_hidden } = req.body;
    if (!name || !price || !category_id) {
      return res.status(400).json({ error: 'Name, price, and category_id are required' });
    }
    let image_base64 = '';
    if (req.file) {
      image_base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    }
    const isHiddenValue = is_hidden === true ? 1 : 0;
    try {
      db.run(
        'INSERT INTO menu (name, description, price, image_base64, category_id, is_hidden) VALUES (?, ?, ?, ?, ?, ?)',
        [name, description || '', parseFloat(price), image_base64, parseInt(category_id), isHiddenValue],
        function (err) {
          if (err) {
            console.error('Error adding menu item:', err.message, err.stack);
            return res.status(500).json({ error: 'Failed to add item', details: err.message });
          }
          console.log('Menu item added:', { id: this.lastID, name, is_hidden: !!isHiddenValue });
          res.json({
            id: this.lastID,
            name,
            description: description || '',
            price: parseFloat(price),
            image_base64,
            category_id: parseInt(category_id),
            is_hidden: !!isHiddenValue
          });
        }
      );
    } catch (err) {
      console.error('Error adding menu item:', err.message, err.stack);
      res.status(500).json({ error: 'Failed to add item', details: err.message });
    }
  });
});

app.put('/api/menu/:id', authenticate, upload.single('image'), (req, res) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  db.get('SELECT role FROM users WHERE id = ?', [userId], async (err, user) => {
    if (err) {
      console.error('Error checking user role:', err.message, err.stack);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const id = parseInt(req.params.id);
    const { name, description, price, category_id, is_hidden } = req.body;
    if (!name || !price || !category_id) {
      return res.status(400).json({ error: 'Name, price, and category_id are required' });
    }
    db.get('SELECT * FROM menu WHERE id = ?', [id], (err, row) => {
      if (err) {
        console.error('Error fetching menu item:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to update item', details: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Item not found' });
      }
      let image_base64 = row.image_base64;
      if (req.file) {
        image_base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      }
      const isHiddenValue = is_hidden === true ? 1 : 0;
      console.log('Updating menu item:', { id, name, description, is_hidden: isHiddenValue }); // Debug log
      db.run(
        'UPDATE menu SET name = ?, description = ?, price = ?, image_base64 = ?, category_id = ?, is_hidden = ? WHERE id = ?',
        [name, description || '', parseFloat(price), image_base64, parseInt(category_id), isHiddenValue, id],
        (err) => {
          if (err) {
            console.error('Error updating menu item:', err.message, err.stack);
            return res.status(500).json({ error: 'Failed to update item', details: err.message });
          }
          console.log('Menu item updated:', { id, name, is_hidden: !!isHiddenValue, description });
          res.json({
            id,
            name,
            description: description || '',
            price: parseFloat(price),
            image_base64,
            category_id: parseInt(category_id),
            is_hidden: !!isHiddenValue
          });
        }
      );
    });
  });
});

app.delete('/api/menu/:id', authenticate, (req, res) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  db.get('SELECT role FROM users WHERE id = ?', [userId], async (err, user) => {
    if (err) {
      console.error('Error checking user role:', err.message, err.stack);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const id = parseInt(req.params.id);
    db.get('SELECT * FROM menu WHERE id = ?', [id], (err, row) => {
      if (err) {
        console.error('Error fetching menu item:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to delete item', details: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Item not found' });
      }
      db.run('DELETE FROM menu WHERE id = ?', [id], (err) => {
        if (err) {
          console.error('Error deleting menu item:', err.message, err.stack);
          return res.status(500).json({ error: 'Failed to delete item', details: err.message });
        }
        console.log('Menu item deleted:', { id });
        res.json({ message: 'Item deleted' });
      });
    });
  });
});

// Orders endpoints
app.post('/api/orders', authenticate, (req, res) => {
  const { table_id, user_id, items, total, payment_method, payment_status, transaction_id, transaction_date } = req.body;
  const authUserId = req.userId;
  console.log('Order request:', { table_id, itemCount: items ? items.length : 0, total, user_id, authUserId, payment_method, payment_status });

  if (!table_id || isNaN(parseInt(table_id)) || parseInt(table_id) <= 0) {
    return res.status(400).json({ error: 'A valid table number is required' });
  }
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'At least one item is required' });
  }
  if (!total || isNaN(parseFloat(total)) || parseFloat(total) <= 0) {
    return res.status(400).json({ error: 'A valid total amount is required' });
  }
  if (user_id && user_id !== authUserId) {
    return res.status(403).json({ error: 'Unauthorized user' });
  }
  if (!['cash', 'online'].includes(payment_method)) {
    return res.status(400).json({ error: 'Invalid payment method' });
  }
  if (!['paid', 'not_paid'].includes(payment_status)) {
    return res.status(400).json({ error: 'Invalid payment status' });
  }
  if (payment_method === 'online' && (!transaction_id || !transaction_date)) {
    return res.status(400).json({ error: 'Transaction ID and date are required for online payment' });
  }

  try {
    const timestamp = new Date().toISOString();
    db.run(
      'INSERT INTO orders (table_id, user_id, items, total, status, timestamp, payment_method, payment_status, transaction_id, transaction_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        parseInt(table_id),
        user_id || null,
        JSON.stringify(items),
        parseFloat(total),
        'Pending',
        timestamp,
        payment_method,
        payment_status,
        transaction_id || null,
        transaction_date || null
      ],
      function (err) {
        if (err) {
          console.error('Error adding order:', err.message, err.stack);
          return res.status(500).json({ error: 'Failed to add order', details: err.message });
        }
        console.log('Order added:', { id: this.lastID, table_id, user_id: user_id || 'guest', total, payment_method, payment_status });
        res.json({
          id: this.lastID,
          table_no: parseInt(table_id),
          user_id,
          items,
          total,
          status: 'Pending',
          timestamp,
          payment_method,
          payment_status,
          transaction_id,
          transaction_date
        });
      }
    );
  } catch (err) {
    console.error('Error adding order:', err.message, err.stack);
    res.status(500).json({ error: 'Failed to add order', details: err.message });
  }
});

app.get('/api/orders', authenticate, (req, res) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  db.get('SELECT role FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) {
      console.error('Error checking user role:', err.message, err.stack);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }
    if (!user || (user.role !== 'admin' && user.role !== 'kitchen_staff')) {
      return res.status(403).json({ error: 'Admin or kitchen staff access required' });
    }
    const { startDate, endDate } = req.query;
    let query = `
      SELECT orders.id, orders.table_id AS table_no, orders.user_id, users.username, orders.items, orders.total, orders.status, orders.timestamp AS created_at, orders.payment_method, orders.payment_status, orders.transaction_id, orders.transaction_date
      FROM orders
      LEFT JOIN users ON orders.user_id = users.id
    `;
    const params = [];

    if (startDate || endDate) {
      query += ' WHERE';
      if (startDate) {
        query += ' orders.timestamp >= ?';
        params.push(startDate);
      }
      if (endDate) {
        if (startDate) query += ' AND';
        query += ' orders.timestamp <= ?';
        const endDateObj = new Date(endDate);
        endDateObj.setHours(23, 59, 59, 999);
        params.push(endDateObj.toISOString());
      }
    }

    query += ' ORDER BY orders.timestamp DESC';

    db.all(query, params, (err, rows) => {
      if (err) {
        console.error('Error fetching orders:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to fetch orders', details: err.message });
      }
      const orders = rows.map(row => ({
        ...row,
        items: JSON.parse(row.items),
        username: row.username || 'Guest',
      }));
      console.log(`Orders fetched for ${user.role} user:`, orders.length);
      res.json(orders);
    });
  });
});

app.get('/api/orders/history', authenticate, (req, res) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  console.log('Fetching order history for user:', userId);
  db.all(
    'SELECT id, table_id AS table_no, total, status, timestamp AS created_at, payment_method, payment_status, transaction_id, transaction_date FROM orders WHERE user_id = ? ORDER BY timestamp DESC',
    [userId],
    (err, rows) => {
      if (err) {
        console.error('Error fetching order history:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to fetch order history', details: err.message });
      }
      console.log('Order history fetched:', rows.length);
      res.json(rows);
    }
  );
});

app.get('/api/orders/:id', authenticate, (req, res) => {
  const orderId = parseInt(req.params.id);
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  console.log('Fetching order:', { orderId, userId });
  db.get(
    'SELECT id, table_id AS table_no, user_id, items, total, status, timestamp AS created_at, payment_method, payment_status, transaction_id, transaction_date FROM orders WHERE id = ? AND user_id = ?',
    [orderId, userId],
    (err, row) => {
      if (err) {
        console.error('Error fetching order:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to fetch order', details: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Order not found or unauthorized' });
      }
      row.items = JSON.parse(row.items);
      console.log('Order fetched:', { orderId });
      res.json(row);
    }
  );
});

app.put('/api/orders/:id/cancel', authenticate, (req, res) => {
  const userId = req.userId;
  const orderId = parseInt(req.params.id);

  if (!userId) {
    console.log('Authentication failed: Missing userId');
    return res.status(401).json({ error: 'Authentication required' });
  }

  db.get('SELECT role FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) {
      console.error('Error checking user role:', err.message, err.stack);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }
    if (!user) {
      console.log('User not found:', userId);
      return res.status(404).json({ error: 'User not found' });
    }

    let query = 'SELECT * FROM orders WHERE id = ?';
    let params = [orderId];

    if (user.role !== 'admin' && user.role !== 'kitchen_staff') {
      query += ' AND user_id = ?';
      params.push(userId);
    }

    db.get(query, params, (err, order) => {
      if (err) {
        console.error('Error fetching order:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to fetch order', details: err.message });
      }
      if (!order) {
        console.log('Order not found or unauthorized:', { orderId, userId });
        return res.status(404).json({ error: 'Order not found or unauthorized' });
      }

      if (!['Pending', 'Processing'].includes(order.status)) {
        console.log('Order not cancellable:', { orderId, status: order.status });
        return res.status(400).json({ error: 'Only pending or processing orders can be cancelled' });
      }

      if (order.payment_method === 'online' && order.payment_status === 'paid') {
        console.log('Cannot cancel paid online order:', { orderId });
        return res.status(400).json({ error: 'Cannot cancel paid online orders' });
      }

      db.run(
        'UPDATE orders SET status = ? WHERE id = ?',
        ['Cancelled', orderId],
        function (err) {
          if (err) {
            console.error('Error cancelling order:', err.message, err.stack);
            return res.status(500).json({ error: 'Failed to cancel order', details: err.message });
          }
          if (this.changes === 0) {
            console.log('No order updated:', { orderId });
            return res.status(404).json({ error: 'Order not found' });
          }

          db.get(
            `SELECT id, table_id AS table_no, user_id, items, total, status, timestamp AS created_at, payment_method, payment_status, transaction_id, transaction_date 
             FROM orders WHERE id = ?`,
            [orderId],
            (err, updatedOrder) => {
              if (err) {
                console.error('Error fetching updated order:', err.message, err.stack);
                return res.status(500).json({ error: 'Failed to fetch updated order', details: err.message });
              }
              updatedOrder.items = JSON.parse(updatedOrder.items);
              console.log('Order cancelled:', { orderId, status: 'Cancelled' });
              res.json(updatedOrder);
            }
          );
        }
      );
    });
  });
});

app.put('/api/orders/:orderId', authenticate, (req, res) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  db.get('SELECT role FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) {
      console.error('Error checking user role:', err.message, err.stack);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }
    if (!user || (user.role !== 'admin' && user.role !== 'kitchen_staff')) {
      return res.status(403).json({ error: 'Admin or kitchen staff access required' });
    }
    const orderId = parseInt(req.params.orderId);
    const { status, payment_status } = req.body;

    const validStatuses = ['Pending', 'Processing', 'Delivered', 'Cancelled'];
    const validPaymentStatuses = ['paid', 'not_paid'];
    if (!status && !payment_status) {
      return res.status(400).json({ error: 'Status or payment_status is required' });
    }
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    if (payment_status && !validPaymentStatuses.includes(payment_status)) {
      return res.status(400).json({ error: 'Invalid payment status' });
    }

    db.get('SELECT * FROM orders WHERE id = ?', [orderId], (err, row) => {
      if (err) {
        console.error('Error fetching order:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to update order', details: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Order not found' });
      }

      if (payment_status && row.payment_method === 'online' && payment_status !== 'paid') {
        return res.status(400).json({ error: 'Cannot change payment status for online payments' });
      }

      const updates = {};
      if (status) updates.status = status;
      if (payment_status) updates.payment_status = payment_status;

      const updateFields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
      const updateValues = Object.values(updates);

      if (updateFields.length === 0) {
        return res.status(400).json({ error: 'No valid fields to update' });
      }

      db.run(
        `UPDATE orders SET ${updateFields} WHERE id = ?`,
        [...updateValues, orderId],
        function (err) {
          if (err) {
            console.error('Error updating order:', err.message, err.stack);
            return res.status(500).json({ error: 'Failed to update order', details: err.message });
          }
          if (this.changes === 0) {
            return res.status(404).json({ error: 'Order not found' });
          }
          console.log('Order updated:', { orderId, ...updates });

          db.get(
            `SELECT id, table_id AS table_no, user_id, items, total, status, timestamp AS created_at, payment_method, payment_status, transaction_id, transaction_date 
             FROM orders WHERE id = ?`,
            [orderId],
            (err, updatedRow) => {
              if (err) {
                console.error('Error fetching updated order:', err.message, err.stack);
                return res.status(500).json({ error: 'Failed to fetch updated order', details: err.message });
              }
              updatedRow.items = JSON.parse(updatedRow.items);
              res.json(updatedRow);
            }
          );
        }
      );
    });
  });
});

app.post('/api/banners', authenticate, upload.single('image'), async (req, res) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  db.get('SELECT role FROM users WHERE id = ?', [userId], async (err, user) => {
    if (err) {
      console.error('Error checking user role:', err.message, err.stack);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const { title, description, discount } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }
    let image_base64 = '';
    if (req.file) {
      image_base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    }
    try {
      db.run(
        'INSERT INTO banners (title, description, image_base64, discount) VALUES (?, ?, ?, ?)',
        [title, description || '', image_base64, discount || ''],
        function (err) {
          if (err) {
            console.error('Error adding banner:', err.message, err.stack);
            return res.status(500).json({ error: 'Failed to add banner', details: err.message });
          }
          console.log('Banner added:', { id: this.lastID, title });
          res.json({ id: this.lastID, title, description: description || '', image_base64, discount });
        }
      );
    } catch (err) {
      console.error('Error adding banner:', err.message, err.stack);
      res.status(500).json({ error: 'Failed to add banner', details: err.message });
    }
  });
});

app.put('/api/banners/:id', authenticate, upload.single('image'), (req, res) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  db.get('SELECT role FROM users WHERE id = ?', [userId], async (err, user) => {
    if (err) {
      console.error('Error checking user role:', err.message, err.stack);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const id = parseInt(req.params.id);
    const { title, description, discount } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }
    db.get('SELECT * FROM banners WHERE id = ?', [id], (err, row) => {
      if (err) {
        console.error('Error fetching banner:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to update banner', details: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Banner not found' });
      }
      let image_base64 = row.image_base64;
      if (req.file) {
        image_base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      }
      db.run(
        'UPDATE banners SET title = ?, description = ?, image_base64 = ?, discount = ? WHERE id = ?',
        [title, description || '', image_base64, discount || '', id],
        (err) => {
          if (err) {
            console.error('Error updating banner:', err.message, err.stack);
            return res.status(500).json({ error: 'Failed to update banner', details: err.message });
          }
          console.log('Banner updated:', { id, title });
          res.json({ id, title, description: description || '', image_base64, discount });
        }
      );
    });
  });
});

app.delete('/api/banners/:id', authenticate, (req, res) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  db.get('SELECT role FROM users WHERE id = ?', [userId], async (err, user) => {
    if (err) {
      console.error('Error checking user role:', err.message, err.stack);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const id = parseInt(req.params.id);
    db.get('SELECT * FROM banners WHERE id = ?', [id], (err, row) => {
      if (err) {
        console.error('Error fetching banner:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to delete banner', details: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Banner not found' });
      }
      db.run('DELETE FROM banners WHERE id = ?', id, (err) => {
        if (err) {
          console.error('Error deleting banner:', err.message, err.stack);
          return res.status(500).json({ error: 'Failed to delete banner', details: err.message });
        }
        console.log('Banner deleted:', { id });
        res.json({ message: 'Banner deleted' });
      });
    });
  });
});

// User endpoints
app.get('/api/users/:id', authenticate, (req, res) => {
  const userId = req.userId;
  const id = parseInt(req.params.id);
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  if (userId !== id) {
    return res.status(403).json({ error: 'Unauthorized access' });
  }
  db.get('SELECT id, username, email, phone FROM users WHERE id = ?', [id], (err, row) => {
    if (err) {
      console.error('Error fetching user:', err.message, err.stack);
      return res.status(500).json({ error: 'Failed to fetch user', details: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'User not found' });
    }
    console.log('User fetched:', { id: row.id, username: row.username });
    res.json(row);
  });
});

app.put('/api/users/:id', authenticate, (req, res) => {
  const userId = req.userId;
  const id = parseInt(req.params.id);
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  if (userId !== id) {
    return res.status(403).json({ error: 'Unauthorized access' });
  }
  const { username, email, phone } = req.body;
  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }
  db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
    if (err) {
      console.error('Error fetching user:', err.message, err.stack);
      return res.status(500).json({ error: 'Failed to update user', details: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'User not found' });
    }
    db.get('SELECT id FROM users WHERE username = ? AND id != ?', [username, id], (err, existingUser) => {
      if (err) {
        console.error('Error checking username:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to update user', details: err.message });
      }
      if (existingUser) {
        return res.status(400).json({ error: 'Username already exists' });
      }
      db.run(
        'UPDATE users SET username = ?, email = ?, phone = ? WHERE id = ?',
        [username, email || '', phone || '', id],
        function (err) {
          if (err) {
            console.error('Error updating user:', err.message, err.stack);
            return res.status(500).json({ error: 'Failed to update user', details: err.message });
          }
          if (this.changes === 0) {
            return res.status(404).json({ error: 'User not found' });
          }
          console.log('User updated:', { id, username, phone });
          res.json({ id, username, email, phone });
        }
      );
    });
  });
});

app.delete('/api/users/:id', authenticate, (req, res) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  db.get('SELECT role FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) {
      console.error('Error checking user role:', err.message, err.stack);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    const id = parseInt(req.params.id);
    if (id === userId || id === 1) {
      return res.status(400).json({ error: 'Cannot delete admin user' });
    }
    db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
      if (err) {
        console.error('Error fetching user:', err.message, err.stack);
        return res.status(500).json({ error: 'Failed to delete user', details: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'User not found' });
      }
      db.run('DELETE FROM users WHERE id = ?', [id], (err) => {
        if (err) {
          console.error('Error deleting user:', err.message, err.stack);
          return res.status(500).json({ error: 'Failed to delete user', details: err.message });
        }
        console.log('User deleted:', { id });
        res.json({ message: 'User deleted' });
      });
    });
  });
});

app.get('/api/users', authenticate, (req, res) => {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  db.get('SELECT role FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) {
      console.error('Error checking user role:', err.message, err.stack);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    db.all(
      `SELECT id, username, email, phone, 
              (SELECT COUNT(*) FROM orders WHERE orders.user_id = users.id) AS orders 
       FROM users`,
      [],
      (err, rows) => {
        if (err) {
          console.error('Error fetching users:', err.message, err.stack);
          return res.status(500).json({ error: 'Failed to fetch users', details: err.message });
        }
        console.log('Users fetched:', rows.length);
        res.json(rows);
      }
    );
  });
});

app.listen(5000, '0.0.0.0', () => {
  console.log('Server running on http://0.0.0.0:5000');
});

// Close database on server shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) console.error('Error closing database:', err.message, err.stack);
    console.log('Database connection closed');
    process.exit(0);
  });
});