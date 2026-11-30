const cron = require('node-cron');
const Inventory = require('../models/Inventory');
const transporter = require('../config/nodemailer');

const checkLowStockAndNotify = async () => {
  try {
    const allItems = await Inventory.find();
    const lowStockItems = allItems.filter(
      (item) => Number(item.stock) < Number(item.lowStockThreshold ?? 20)
    );

    if (lowStockItems.length === 0) return;

    const lines = lowStockItems
      .map(
        (item) =>
          `- ${item.name} (${item.category}): ${item.stock} left (Threshold: ${item.lowStockThreshold ?? 20})`
      )
      .join('\n');

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.ADMIN_EMAIL) {
      console.log('Low stock detected (email not configured):\n' + lines);
      return;
    }

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,
      subject: 'Low Stock Alert - PizzaCraft Inventory',
      text: `The following inventory items are below their threshold:\n\n${lines}`,
    });

    console.log('Low stock alert email sent to admin.');
  } catch (error) {
    console.error('Cron low-stock check failed:', error.message);
  }
};

// Runs every hour at minute 0 (change to '*/1 * * * *' while testing)
const startLowStockCron = () => {
  cron.schedule('0 * * * *', checkLowStockAndNotify);
};

module.exports = { startLowStockCron, checkLowStockAndNotify };