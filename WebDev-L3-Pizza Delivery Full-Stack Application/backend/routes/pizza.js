const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { protect } = require('../middleware/auth');

const inventoryCol = () => mongoose.connection.db.collection('inventories');

router.get('/options', protect, async (req, res) => {
  try {
    const all = await inventoryCol().find({ isAvailable: true }).toArray();
    res.json({
      bases:      all.filter(i => i.category === 'base'),
      sauces:     all.filter(i => i.category === 'sauce'),
      cheeses:    all.filter(i => i.category === 'cheese'),
      vegetables: all.filter(i => i.category === 'vegetable'),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/options/public', async (req, res) => {
  try {
    const all = await inventoryCol().find({ isAvailable: true }).toArray();
    res.json({
      bases:      all.filter(i => i.category === 'base'),
      sauces:     all.filter(i => i.category === 'sauce'),
      cheeses:    all.filter(i => i.category === 'cheese'),
      vegetables: all.filter(i => i.category === 'vegetable'),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
