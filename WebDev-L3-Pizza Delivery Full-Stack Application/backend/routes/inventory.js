const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { ObjectId } = require('mongodb');
const { protect, adminOnly } = require('../middleware/auth');
const { checkAndAlert } = require('../utils/cronJobs');

const col = () => mongoose.connection.db.collection('inventories');

router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const items = await col().find({}).sort({ category: 1, name: 1 }).toArray();
    res.json({ items });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { category, name, stock, price, alertThreshold } = req.body;
    if (!category || !name || stock === undefined || !price)
      return res.status(400).json({ message: 'Category, name, stock, and price are required' });

    const result = await col().insertOne({
      category, name,
      stock: Number(stock),
      price: Number(price),
      alertThreshold: Number(alertThreshold) || 20,
      isAvailable: Number(stock) > 0,
      updatedAt: new Date(),
    });

    const item = await col().findOne({ _id: result.insertedId });
    res.status(201).json({ message: 'Item added', item });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { stock, alertThreshold, price, isAvailable } = req.body;
    const update = { updatedAt: new Date() };
    if (stock !== undefined) { update.stock = Number(stock); update.isAvailable = Number(stock) > 0; }
    if (alertThreshold !== undefined) update.alertThreshold = Number(alertThreshold);
    if (price !== undefined) update.price = Number(price);
    if (isAvailable !== undefined) update.isAvailable = isAvailable;

    await col().updateOne({ _id: new ObjectId(req.params.id) }, { $set: update });
    const item = await col().findOne({ _id: new ObjectId(req.params.id) });
    if (!item) return res.status(404).json({ message: 'Item not found' });

    const io = req.app.get('io');
    await checkAndAlert(io);

    res.json({ message: 'Stock updated', item });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await col().deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ message: 'Item removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/check-alert', protect, adminOnly, async (req, res) => {
  try {
    const io = req.app.get('io');
    await checkAndAlert(io);
    res.json({ message: 'Stock check triggered' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
