const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { ObjectId } = require('mongodb');
const { protect, adminOnly } = require('../middleware/auth');

const col = () => mongoose.connection.db.collection('orders');
const invCol = () => mongoose.connection.db.collection('inventories');

// POST /api/orders
router.post('/', protect, async (req, res) => {
  try {
    const { pizza, deliveryAddress, totalAmount, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    if (!pizza || !pizza.base || !pizza.sauce || !pizza.cheese)
      return res.status(400).json({ message: 'Pizza base, sauce, and cheese are required' });

    const [base, sauce, cheese] = await Promise.all([
      invCol().findOne({ _id: new ObjectId(pizza.base) }),
      invCol().findOne({ _id: new ObjectId(pizza.sauce) }),
      invCol().findOne({ _id: new ObjectId(pizza.cheese) }),
    ]);

    if (!base)  return res.status(400).json({ message: 'Invalid pizza base' });
    if (!sauce) return res.status(400).json({ message: 'Invalid sauce' });
    if (!cheese) return res.status(400).json({ message: 'Invalid cheese' });
    if (base.stock < 1)  return res.status(400).json({ message: `${base.name} is out of stock` });
    if (sauce.stock < 1) return res.status(400).json({ message: `${sauce.name} is out of stock` });
    if (cheese.stock < 1) return res.status(400).json({ message: `${cheese.name} is out of stock` });

    const vegIds = Array.isArray(pizza.vegetables) ? pizza.vegetables : [];
    const vegetables = await Promise.all(vegIds.map(id => invCol().findOne({ _id: new ObjectId(id) })));
    const validVegs = vegetables.filter(Boolean);

    const order = {
      user: req.user._id,
      pizza: {
        base: new ObjectId(pizza.base),
        sauce: new ObjectId(pizza.sauce),
        cheese: new ObjectId(pizza.cheese),
        vegetables: vegIds.map(id => new ObjectId(id)),
      },
      pizzaDetails: {
        baseName: base.name,
        sauceName: sauce.name,
        cheeseName: cheese.name,
        vegetableNames: validVegs.map(v => v.name),
      },
      totalAmount,
      deliveryAddress: deliveryAddress || {},
      status: 'Order Received',
      payment: {
        razorpayOrderId: razorpayOrderId || 'demo',
        razorpayPaymentId: razorpayPaymentId || 'demo',
        razorpaySignature: razorpaySignature || 'demo',
        status: 'paid',
      },
      statusHistory: [{ status: 'Order Received', timestamp: new Date() }],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await col().insertOne(order);
    const newOrder = await col().findOne({ _id: result.insertedId });

    // Decrement stock
    await Promise.all([
      invCol().updateOne({ _id: new ObjectId(pizza.base) },   { $inc: { stock: -1 } }),
      invCol().updateOne({ _id: new ObjectId(pizza.sauce) },  { $inc: { stock: -1 } }),
      invCol().updateOne({ _id: new ObjectId(pizza.cheese) }, { $inc: { stock: -1 } }),
      ...vegIds.map(id => invCol().updateOne({ _id: new ObjectId(id) }, { $inc: { stock: -1 } })),
    ]);
    await invCol().updateMany({ stock: { $lte: 0 } }, { $set: { isAvailable: false } });

    const io = req.app.get('io');
    if (io) io.to('admin_room').emit('new_order', { order: newOrder });

    res.status(201).json({ message: 'Order placed successfully', order: newOrder });
  } catch (error) {
    console.error('❌ Order error:', error.message);
    res.status(500).json({ message: error.message });
  }
});

// GET /api/orders/my
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await col().find({ user: req.user._id }).sort({ createdAt: -1 }).toArray();
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/orders (admin)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const orders = await col().find({}).sort({ createdAt: -1 }).toArray();
    // Attach user info
    const usersCol = mongoose.connection.db.collection('users');
    const populated = await Promise.all(orders.map(async o => {
      const user = o.user ? await usersCol.findOne({ _id: o.user }, { projection: { name: 1, email: 1 } }) : null;
      return { ...o, user };
    }));
    res.json({ orders: populated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/orders/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await col().findOne({ _id: new ObjectId(req.params.id) });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (req.user.role !== 'admin' && order.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Access denied' });

    res.json({ order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/orders/:id/status (admin)
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status))
      return res.status(400).json({ message: 'Invalid status' });

    const oid = new ObjectId(req.params.id);
    await col().updateOne(
      { _id: oid },
      {
        $set: { status, updatedAt: new Date() },
        $push: { statusHistory: { status, timestamp: new Date() } },
      }
    );

    const order = await col().findOne({ _id: oid });

    const io = req.app.get('io');
    if (io) {
      io.to(`order_${req.params.id}`).emit('order_status_update', { orderId: req.params.id, status, timestamp: new Date() });
      io.to('admin_room').emit('order_status_updated', { orderId: req.params.id, status });
    }

    res.json({ message: 'Status updated', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
