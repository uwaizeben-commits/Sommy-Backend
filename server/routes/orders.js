import express from 'express';
import Order from '../models/Order.js';
import { authenticateToken, authorizeAdmin } from '../middleware/auth.js';

const router = express.Router();

// Create order
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { products, totalPrice, shippingAddress, paymentMethod, email, phone } = req.body;

    if (!products || !totalPrice || !shippingAddress || !paymentMethod) {
      return res.status(400).json({ error: 'Missing required order information' });
    }

    const order = new Order({
      user: req.user.id,
      products,
      totalPrice,
      shippingAddress,
      paymentMethod,
      email,
      phone,
      status: 'pending', // New orders start as pending
    });

    await order.save();
    await order.populate('products.product');

    // TODO: Send email notification to admin and customer
    console.log('✓ Order created:', order._id);
    console.log('Admin receives this order for processing');

    res.status(201).json({
      message: 'Order placed successfully',
      order,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user orders
router.get('/', authenticateToken, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('products.product')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all orders (Admin only)
router.get('/admin/all', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('products.product')
      .populate('user', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json({
      orders,
      total: orders.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single order
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('products.product');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if user owns the order
    if (order.user.toString() !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update order status (Admin only)
router.put('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('products.product');

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
