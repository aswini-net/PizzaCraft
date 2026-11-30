const MenuItem = require('../models/MenuItem');

// @route GET /api/menu (public or authenticated users)
const getMenuItems = async (req, res) => {
  try {
    const items = await MenuItem.find().sort({ createdAt: -1 });
    return res.status(200).json(items);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route POST /api/menu (admin)
const createMenuItem = async (req, res) => {
  try {
    const { name, description, price, image, isVeg, isAvailable } = req.body;

    if (!name || !description || price === undefined || Number(price) <= 0) {
      return res.status(400).json({ message: 'Name, description, and a valid price are required.' });
    }

    const created = await MenuItem.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      image: image?.trim() || undefined,
      isVeg: isVeg !== undefined ? Boolean(isVeg) : true,
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
    });

    return res.status(201).json(created);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route PUT /api/menu/:id (admin)
const updateMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Menu item not found.' });
    }

    if (req.body.name !== undefined) item.name = req.body.name.trim();
    if (req.body.description !== undefined) item.description = req.body.description.trim();
    if (req.body.price !== undefined) item.price = Number(req.body.price);
    if (req.body.image !== undefined) item.image = req.body.image.trim();
    if (req.body.isVeg !== undefined) item.isVeg = Boolean(req.body.isVeg);
    if (req.body.isAvailable !== undefined) item.isAvailable = Boolean(req.body.isAvailable);

    const updated = await item.save();
    return res.status(200).json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route DELETE /api/menu/:id (admin)
const deleteMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Menu item not found.' });
    }

    await item.deleteOne();
    return res.status(200).json({ message: 'Menu item deleted.', id: req.params.id });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
};