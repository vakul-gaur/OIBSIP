const cron = require('node-cron');
const mongoose = require('mongoose');
const { sendLowStockAlert } = require('./email');

const invCol = () => mongoose.connection.db.collection('inventories');

const startInventoryCheck = (io) => {
  cron.schedule('0 8 * * *', async () => {
    console.log('⏰ Cron: Checking inventory...');
    await checkAndAlert(io);
  });
  cron.schedule('0 */2 * * *', async () => {
    await checkAndAlert(io);
  });
  console.log('✅ Cron jobs started');
};

const checkAndAlert = async (io) => {
  try {
    if (!mongoose.connection.db) return;
    const items = await invCol().find({}).toArray();
    const lowStock = items.filter(i => i.stock < (i.alertThreshold || 20));

    if (lowStock.length > 0) {
      console.log(`⚠️  Low stock: ${lowStock.map(i => i.name).join(', ')}`);
      try {
        await sendLowStockAlert(lowStock);
      } catch (e) {
        console.error('Alert email failed:', e.message);
      }
      if (io) io.to('admin_room').emit('low_stock_alert', { items: lowStock, timestamp: new Date() });
    }
  } catch (error) {
    console.error('Cron error:', error.message);
  }
};

module.exports = { startInventoryCheck, checkAndAlert };
