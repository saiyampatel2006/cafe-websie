const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Database setup
const db = new sqlite3.Database('./coffee_shop.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  db.serialize(() => {
    // Create orders table
    db.run(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        items TEXT NOT NULL,
        total REAL NOT NULL,
        customer_info TEXT,
        status TEXT DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) {
        console.error('Error creating orders table:', err.message);
      } else {
        console.log('Orders table created or already exists.');
      }
    });

    // Create products table
    db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        category TEXT DEFAULT 'coffee',
        image TEXT,
        available INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) {
        console.error('Error creating products table:', err.message);
      } else {
        console.log('Products table created or already exists.');
        seedProducts();
      }
    });
  });
}

// Seed default products
function seedProducts() {
  db.get('SELECT COUNT(*) as count FROM products', [], (err, row) => {
    if (err) {
      console.error('Error checking products:', err.message);
      return;
    }

    if (row.count === 0) {
      const defaultProducts = [
        ['Espresso', 'Rich and bold single shot espresso', 3.99, 'coffee', null],
        ['Americano', 'Espresso with hot water', 4.49, 'coffee', null],
        ['Cappuccino', 'Espresso with steamed milk foam', 4.99, 'coffee', null],
        ['Latte', 'Espresso with steamed milk', 5.49, 'coffee', null],
        ['Mocha', 'Chocolate espresso drink', 5.99, 'coffee', null],
        ['Iced Coffee', 'Cold brew over ice', 4.99, 'cold', null],
        ['Green Tea', 'Premium green tea', 3.49, 'tea', null],
        ['Black Tea', 'Classic black tea', 3.49, 'tea', null],
        ['Croissant', 'Buttery French croissant', 3.99, 'pastry', null],
        ['Blueberry Muffin', 'Fresh baked muffin', 3.99, 'pastry', null]
      ];

      const stmt = db.prepare('INSERT INTO products (name, description, price, category, image) VALUES (?, ?, ?, ?, ?)');
      defaultProducts.forEach(product => {
        stmt.run(product);
      });
      stmt.finalize();
      console.log('Default products seeded.');
    }
  });
}

// Serve static frontend files
app.use(express.static(__dirname));

// Serve static files from assets
app.use('/assets', express.static(__dirname + '/assets'));

// Serve CSS
app.use('/css', express.static(__dirname + '/css'));

// Serve JS
app.use('/js', express.static(__dirname + '/js'));

// Routes
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

// Serve admin panel
app.get('/admin', (req, res) => {
  res.sendFile(__dirname + '/admin.html');
});

// Get all orders (for admin purposes)
app.get('/api/orders', (req, res) => {
  db.all('SELECT * FROM orders ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      console.error('Error fetching orders:', err.message);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.json(rows);
  });
});

// Create a new order
app.post('/api/orders', (req, res) => {
  try {
    const { items, total, customerInfo } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Items are required' });
    }

    if (!total || typeof total !== 'number') {
      return res.status(400).json({ error: 'Total is required and must be a number' });
    }

    const itemsJson = JSON.stringify(items);
    const customerInfoJson = customerInfo ? JSON.stringify(customerInfo) : null;

    const sql = 'INSERT INTO orders (items, total, customer_info, status) VALUES (?, ?, ?, ?)';
    const params = [itemsJson, total, customerInfoJson, 'pending'];

    db.run(sql, params, function(err) {
      if (err) {
        console.error('Error creating order:', err.message);
        return res.status(500).json({ error: 'Internal server error' });
      }

      const orderId = this.lastID;
      console.log('New order created with ID:', orderId);

      res.status(201).json({
        message: 'Order placed successfully!',
        orderId: orderId
      });
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get order by ID
app.get('/api/orders/:id', (req, res) => {
  const orderId = parseInt(req.params.id);

  db.get('SELECT * FROM orders WHERE id = ?', [orderId], (err, row) => {
    if (err) {
      console.error('Error fetching order:', err.message);
      return res.status(500).json({ error: 'Internal server error' });
    }

    if (!row) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(row);
  });
});

// ========== PRODUCTS API ==========

// Get all products
app.get('/api/products', (req, res) => {
  const { category, available } = req.query;
  let sql = 'SELECT * FROM products';
  const params = [];
  const conditions = [];

  if (category) {
    conditions.push('category = ?');
    params.push(category);
  }
  if (available !== undefined) {
    conditions.push('available = ?');
    params.push(available === 'true' ? 1 : 0);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }
  sql += ' ORDER BY category, name';

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error('Error fetching products:', err.message);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.json(rows);
  });
});

// Get product by ID
app.get('/api/products/:id', (req, res) => {
  const productId = parseInt(req.params.id);

  db.get('SELECT * FROM products WHERE id = ?', [productId], (err, row) => {
    if (err) {
      console.error('Error fetching product:', err.message);
      return res.status(500).json({ error: 'Internal server error' });
    }

    if (!row) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(row);
  });
});

// Create a new product
app.post('/api/products', (req, res) => {
  try {
    const { name, description, price, category, image } = req.body;

    if (!name || !price) {
      return res.status(400).json({ error: 'Name and price are required' });
    }

    if (typeof price !== 'number' || price <= 0) {
      return res.status(400).json({ error: 'Price must be a positive number' });
    }

    const sql = 'INSERT INTO products (name, description, price, category, image) VALUES (?, ?, ?, ?, ?)';
    const params = [name, description || null, price, category || 'coffee', image || null];

    db.run(sql, params, function(err) {
      if (err) {
        console.error('Error creating product:', err.message);
        return res.status(500).json({ error: 'Internal server error' });
      }

      const productId = this.lastID;
      console.log('New product created with ID:', productId);

      res.status(201).json({
        message: 'Product created successfully!',
        productId: productId
      });
    });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a product
app.put('/api/products/:id', (req, res) => {
  const productId = parseInt(req.params.id);
  const { name, description, price, category, image, available } = req.body;

  const updates = [];
  const params = [];

  if (name !== undefined) {
    updates.push('name = ?');
    params.push(name);
  }
  if (description !== undefined) {
    updates.push('description = ?');
    params.push(description);
  }
  if (price !== undefined) {
    if (typeof price !== 'number' || price <= 0) {
      return res.status(400).json({ error: 'Price must be a positive number' });
    }
    updates.push('price = ?');
    params.push(price);
  }
  if (category !== undefined) {
    updates.push('category = ?');
    params.push(category);
  }
  if (image !== undefined) {
    updates.push('image = ?');
    params.push(image);
  }
  if (available !== undefined) {
    updates.push('available = ?');
    params.push(available ? 1 : 0);
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  params.push(productId);

  db.run('UPDATE products SET ' + updates.join(', ') + ' WHERE id = ?', params, function(err) {
    if (err) {
      console.error('Error updating product:', err.message);
      return res.status(500).json({ error: 'Internal server error' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ message: 'Product updated successfully' });
  });
});

// Delete a product
app.delete('/api/products/:id', (req, res) => {
  const productId = parseInt(req.params.id);

  db.run('DELETE FROM products WHERE id = ?', [productId], function(err) {
    if (err) {
      console.error('Error deleting product:', err.message);
      return res.status(500).json({ error: 'Internal server error' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  });
});

// Get product categories
app.get('/api/categories', (req, res) => {
  db.all('SELECT DISTINCT category FROM products ORDER BY category', [], (err, rows) => {
    if (err) {
      console.error('Error fetching categories:', err.message);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.json(rows.map(row => row.category));
  });
});

// Update order status
app.put('/api/orders/:id/status', (req, res) => {
  const orderId = parseInt(req.params.id);
  const { status } = req.body;

  if (!['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  db.run('UPDATE orders SET status = ? WHERE id = ?', [status, orderId], function(err) {
    if (err) {
      console.error('Error updating order status:', err.message);
      return res.status(500).json({ error: 'Internal server error' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ message: 'Order status updated' });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed.');
    }
    process.exit(0);
  });
});