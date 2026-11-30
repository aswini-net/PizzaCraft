const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: {
      type: String,
      enum: ['base', 'sauce', 'cheese', 'veggie'],
      required: true,
    },
    price: { type: Number, required: true },
    stock: { type: Number, required: true, default: 50 },
    lowStockThreshold: { type: Number, default: 20 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Inventory', inventorySchema);