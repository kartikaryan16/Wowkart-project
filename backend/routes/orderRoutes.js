import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { memoryStore } from '../db.js';

const router = express.Router();

// GET /api/orders - Get all orders (Support Exec / Super Admin)
router.get('/', async (req, res) => {
  try {
    const { status, email, search } = req.query;

    if (memoryStore.isMongoConnected) {
      let query = {};
      if (status && status !== 'All') query.orderStatus = status;
      if (email) query.customerEmail = email;
      if (search) {
        query.$or = [
          { orderId: { $regex: search, $options: 'i' } },
          { customerName: { $regex: search, $options: 'i' } },
          { customerEmail: { $regex: search, $options: 'i' } },
          { customerMobile: { $regex: search, $options: 'i' } }
        ];
      }
      const orders = await Order.find(query).sort({ createdAt: -1 });
      return res.json(orders);
    } else {
      let orders = [...memoryStore.orders];
      if (status && status !== 'All') {
        orders = orders.filter(o => o.orderStatus.toLowerCase() === status.toString().toLowerCase());
      }
      if (email) {
        orders = orders.filter(o => o.customerEmail.toLowerCase() === email.toString().toLowerCase());
      }
      if (search) {
        const term = search.toString().toLowerCase();
        orders = orders.filter(o =>
          o.orderId.toLowerCase().includes(term) ||
          o.customerName.toLowerCase().includes(term) ||
          o.customerEmail.toLowerCase().includes(term) ||
          o.customerMobile?.toLowerCase().includes(term)
        );
      }
      orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json(orders);
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// POST /api/orders - Create new order
router.post('/', async (req, res) => {
  try {
    const { customerName, customerEmail, customerMobile, items, totalAmount, shippingAddress, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }

    const orderId = 'ORD-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);

    const newOrderData = {
      orderId,
      customerName,
      customerEmail,
      customerMobile: customerMobile || '+91 98765 00000',
      items,
      totalAmount,
      shippingAddress,
      paymentMethod: paymentMethod || 'UPI',
      paymentStatus: 'Paid',
      orderStatus: 'Placed',
      supportNotes: 'New order placed online',
      createdAt: new Date().toISOString()
    };

    // Deduct product stock automatically
    if (memoryStore.isMongoConnected) {
      for (const item of items) {
        await Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } });
      }
      const createdOrder = await Order.create(newOrderData);
      return res.status(201).json(createdOrder);
    } else {
      for (const item of items) {
        const prod = memoryStore.products.find(p => p._id === item.productId);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - item.quantity);
        }
      }
      const createdOrder = {
        _id: 'ord_' + Date.now(),
        ...newOrderData
      };
      memoryStore.orders.unshift(createdOrder);
      return res.status(201).json(createdOrder);
    }
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to place order' });
  }
});

// PUT /api/orders/:id/status - Update order status & support notes
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus, supportNotes, paymentStatus } = req.body;

    const updates = {};
    if (orderStatus) updates.orderStatus = orderStatus;
    if (supportNotes !== undefined) updates.supportNotes = supportNotes;
    if (paymentStatus) updates.paymentStatus = paymentStatus;

    if (memoryStore.isMongoConnected) {
      const updatedOrder = await Order.findByIdAndUpdate(id, updates, { new: true });
      return res.json(updatedOrder);
    } else {
      const order = memoryStore.orders.find(o => o._id === id || o.orderId === id);
      if (!order) return res.status(404).json({ error: 'Order not found' });
      Object.assign(order, updates);
      return res.json(order);
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

export default router;
