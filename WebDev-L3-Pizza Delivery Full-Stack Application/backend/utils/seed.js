require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/pizzaapp');
  console.log('Connected to MongoDB');

  // Use raw collections — bypass all mongoose middleware/hooks
  const db = mongoose.connection.db;
  const usersCol = db.collection('users');
  const inventoryCol = db.collection('inventories');

  await usersCol.deleteMany({});
  await inventoryCol.deleteMany({});

  // Hash passwords manually
  const adminHash = await bcrypt.hash('admin123', 12);
  const userHash = await bcrypt.hash('user123', 12);

  await usersCol.insertMany([
    {
      name: 'Admin',
      email: 'admin@pizza.com',
      password: adminHash,
      role: 'admin',
      isVerified: true,
      createdAt: new Date(),
    },
    {
      name: 'Test User',
      email: 'user@pizza.com',
      password: userHash,
      role: 'user',
      isVerified: true,
      createdAt: new Date(),
    },
  ]);
  console.log('✅ Users created');

  await inventoryCol.insertMany([
    { category: 'base', name: 'Thin Crust', stock: 50, price: 80, alertThreshold: 10, isAvailable: true },
    { category: 'base', name: 'Thick Crust', stock: 45, price: 90, alertThreshold: 10, isAvailable: true },
    { category: 'base', name: 'Cheese Burst', stock: 30, price: 120, alertThreshold: 10, isAvailable: true },
    { category: 'base', name: 'Whole Wheat', stock: 25, price: 100, alertThreshold: 10, isAvailable: true },
    { category: 'base', name: 'Gluten-Free', stock: 15, price: 150, alertThreshold: 5, isAvailable: true },
    { category: 'sauce', name: 'Classic Tomato', stock: 60, price: 30, alertThreshold: 15, isAvailable: true },
    { category: 'sauce', name: 'BBQ', stock: 55, price: 40, alertThreshold: 15, isAvailable: true },
    { category: 'sauce', name: 'Pesto', stock: 40, price: 50, alertThreshold: 10, isAvailable: true },
    { category: 'sauce', name: 'Alfredo', stock: 35, price: 55, alertThreshold: 10, isAvailable: true },
    { category: 'sauce', name: 'Spicy Arrabbiata', stock: 30, price: 45, alertThreshold: 10, isAvailable: true },
    { category: 'cheese', name: 'Mozzarella', stock: 70, price: 60, alertThreshold: 20, isAvailable: true },
    { category: 'cheese', name: 'Cheddar', stock: 50, price: 65, alertThreshold: 15, isAvailable: true },
    { category: 'cheese', name: 'Parmesan', stock: 40, price: 80, alertThreshold: 10, isAvailable: true },
    { category: 'cheese', name: 'Gouda', stock: 30, price: 90, alertThreshold: 10, isAvailable: true },
    { category: 'cheese', name: 'Vegan Cheese', stock: 20, price: 100, alertThreshold: 8, isAvailable: true },
    { category: 'vegetable', name: 'Bell Peppers', stock: 80, price: 20, alertThreshold: 20, isAvailable: true },
    { category: 'vegetable', name: 'Mushrooms', stock: 75, price: 25, alertThreshold: 20, isAvailable: true },
    { category: 'vegetable', name: 'Olives', stock: 60, price: 30, alertThreshold: 15, isAvailable: true },
    { category: 'vegetable', name: 'Onions', stock: 90, price: 15, alertThreshold: 25, isAvailable: true },
    { category: 'vegetable', name: 'Corn', stock: 70, price: 20, alertThreshold: 20, isAvailable: true },
    { category: 'vegetable', name: 'Jalapeños', stock: 50, price: 25, alertThreshold: 15, isAvailable: true },
    { category: 'vegetable', name: 'Spinach', stock: 45, price: 20, alertThreshold: 15, isAvailable: true },
    { category: 'vegetable', name: 'Sun-dried Tomatoes', stock: 35, price: 35, alertThreshold: 10, isAvailable: true },
  ]);
  console.log('✅ Inventory seeded with 23 items');

  console.log('\n🍕 Done!');
  console.log('Admin : admin@pizza.com / admin123 → /admin/login');
  console.log('User  : user@pizza.com  / user123  → /login');
  process.exit(0);
};

seed().catch(err => {
  console.error('Seed error:', err.message);
  process.exit(1);
});
