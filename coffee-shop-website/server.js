const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const PDFDocument = require('pdfkit');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// In-memory storage for orders (in production, use a database)
let orders = [];
let orderIdCounter = 1;

// Function to generate invoice PDF
function generateInvoicePDF(order) {
  const doc = new PDFDocument();
  const buffers = [];

  doc.on('data', buffers.push.bind(buffers));
  doc.on('end', () => {});

  // Header
  doc.fontSize(20).text('Coffee Shop Invoice', { align: 'center' });
  doc.moveDown();

  // Order details
  doc.fontSize(14).text(`Order ID: ${order.id}`);
  doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`);
  doc.text(`Status: ${order.status}`);
  doc.moveDown();

  // Items table
  doc.fontSize(12).text('Items:', { underline: true });
  doc.moveDown(0.5);

  order.items.forEach(item => {
    doc.text(`${item.name} - Quantity: ${item.quantity} - Price: Rs. ${item.price} each - Total: Rs. ${item.price * item.quantity}`);
  });

  doc.moveDown();
  doc.fontSize(14).text(`Total Amount: Rs. ${order.total}`, { bold: true });

  doc.moveDown(2);
  doc.fontSize(10).text('Thank you for your order!', { align: 'center' });

  doc.end();

  return Buffer.concat(buffers);
}

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Coffee Shop Backend API' });
});

// Get all orders (for admin purposes)
app.get('/api/orders', (req, res) => {
  res.json(orders);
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

    const order = {
      id: orderIdCounter++,
      items,
      total,
      customerInfo: customerInfo || {},
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    orders.push(order);

    console.log('New order received:', order);

    res.status(201).json({
      message: 'Order placed successfully!',
      orderId: order.id,
      order
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get order by ID
app.get('/api/orders/:id', (req, res) => {
  const orderId = parseInt(req.params.id);
  const order = orders.find(o => o.id === orderId);

  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  res.json(order);
});

// Update order status
app.put('/api/orders/:id/status', (req, res) => {
  const orderId = parseInt(req.params.id);
  const { status } = req.body;

  const order = orders.find(o => o.id === orderId);

  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  if (!['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  order.status = status;
  res.json({ message: 'Order status updated', order });
});

// Download invoice PDF
app.get('/api/orders/:id/pdf', (req, res) => {
  const orderId = parseInt(req.params.id);
  const order = orders.find(o => o.id === orderId);

  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const pdfBuffer = generateInvoicePDF(order);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=invoice-${orderId}.pdf`);
  res.send(pdfBuffer);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});