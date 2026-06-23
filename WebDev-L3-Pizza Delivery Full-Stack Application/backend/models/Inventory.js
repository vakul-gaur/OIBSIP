const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ['base', 'sauce', 'cheese', 'vegetable'],
    required: true,
  },
  name: { type: String, required: true, trim: true },
  stock: { type: Number, required: true, default: 100, min: 0 },
  alertThreshold: { type: Number, default: 20 },
  price: { type: Number, required: true, default: 0 },
  imageUrl: { type: String, default: '' },
  isAvailable: { type: Boolean, default: true },
  updatedAt: { type: Date, default: Date.now },
});

inventorySchema.pre('save', function (next) {
  this.updatedAt = new Date();
  this.isAvailable = this.stock > 0;
  next();
});

module.exports = mongoose.model('Inventory', inventorySchema);
