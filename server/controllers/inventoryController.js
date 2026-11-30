const Inventory = require('../models/Inventory');

const STARTER_ITEMS = [
  { name: 'Thin Crust', category: 'base', price: 150, stock: 50, lowStockThreshold: 20 },
  { name: 'Thick Crust', category: 'base', price: 180, stock: 50, lowStockThreshold: 20 },
  { name: 'Cheese Burst', category: 'base', price: 250, stock: 40, lowStockThreshold: 20 },
  { name: 'Wheat Crust', category: 'base', price: 160, stock: 45, lowStockThreshold: 20 },
  { name: 'Gluten-Free', category: 'base', price: 220, stock: 30, lowStockThreshold: 20 },
  { name: 'Classic Marinara', category: 'sauce', price: 30, stock: 60, lowStockThreshold: 20 },
  { name: 'Spicy Garlic', category: 'sauce', price: 40, stock: 50, lowStockThreshold: 20 },
  { name: 'BBQ Sauce', category: 'sauce', price: 50, stock: 50, lowStockThreshold: 20 },
  { name: 'Pesto', category: 'sauce', price: 60, stock: 35, lowStockThreshold: 20 },
  { name: 'Creamy Alfredo', category: 'sauce', price: 50, stock: 45, lowStockThreshold: 20 },
  { name: 'Mozzarella', category: 'cheese', price: 60, stock: 60, lowStockThreshold: 20 },
  { name: 'Cheddar', category: 'cheese', price: 70, stock: 50, lowStockThreshold: 20 },
  { name: 'Parmesan', category: 'cheese', price: 80, stock: 40, lowStockThreshold: 20 },
  { name: 'Vegan Cheese', category: 'cheese', price: 90, stock: 30, lowStockThreshold: 20 },
  { name: 'Onions', category: 'veggie', price: 20, stock: 70, lowStockThreshold: 20 },
  { name: 'Capsicum', category: 'veggie', price: 25, stock: 65, lowStockThreshold: 20 },
  { name: 'Mushrooms', category: 'veggie', price: 35, stock: 55, lowStockThreshold: 20 },
  { name: 'Olives', category: 'veggie', price: 40, stock: 50, lowStockThreshold: 20 },
  { name: 'Jalapenos', category: 'veggie', price: 30, stock: 50, lowStockThreshold: 20 },
  { name: 'Sweet Corn', category: 'veggie', price: 25, stock: 60, lowStockThreshold: 20 },
];

// @route GET /api/inventory
const getInventory = async (req, res) => {
  try {
    let items = await Inventory.find().sort({ category: 1, name: 1 });
    if (items.length === 0) {
      items = await Inventory.insertMany(STARTER_ITEMS);
    }
    return res.status(200).json(items);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route PUT /api/inventory/:id
const updateInventoryItem = async (req, res) => {
  try {
    const { stock, lowStockThreshold, price, name } = req.body;
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    if (stock !== undefined) item.stock = Math.max(0, Number(stock));
    if (lowStockThreshold !== undefined) item.lowStockThreshold = Math.max(0, Number(lowStockThreshold));
    if (price !== undefined) item.price = Math.max(0, Number(price));
    if (name !== undefined) item.name = name.trim();

    await item.save();
    return res.status(200).json({ message: 'Inventory updated', item });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getInventory,
  updateInventoryItem,
};