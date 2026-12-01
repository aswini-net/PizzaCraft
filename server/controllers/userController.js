const User = require('../models/User');
const bcrypt = require('bcryptjs');
const Order = require('../models/Order');

// @route GET /api/users/addresses
const getAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    return res.status(200).json(user.addresses || []);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route POST /api/users/addresses
const addAddress = async (req, res) => {
  try {
    const { street, city, state, pincode, isDefault, tag } = req.body;

    if (!street || !city || !state || !pincode) {
      return res.status(400).json({ message: 'All address fields are required.' });
    }

    const user = await User.findById(req.user._id);

    if (isDefault || user.addresses.length === 0) {
      user.addresses.forEach((addr) => (addr.isDefault = false));
    }

    user.addresses.push({
      street,
      city,
      state,
      pincode,
      tag: tag || 'Home',
      isDefault: isDefault || user.addresses.length === 0,
    });

    await user.save();
    return res.status(201).json(user.addresses);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route DELETE /api/users/addresses/:addressId
const deleteAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.addresses = user.addresses.filter((a) => a._id.toString() !== req.params.addressId);

    if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }

    await user.save();
    return res.status(200).json(user.addresses);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route PUT /api/users/addresses/:addressId/default
const setDefaultAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.addresses.forEach((addr) => {
      addr.isDefault = addr._id.toString() === req.params.addressId;
    });

    await user.save();
    return res.status(200).json(user.addresses);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route PUT /api/users/profile
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (req.body.name) {
      user.name = req.body.name.trim();
    }

    const updatedUser = await user.save();
    return res.status(200).json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route PUT /api/users/change-password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Both current and new password are required.' });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect current password.' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    return res.status(200).json({ message: 'Password updated successfully.' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route DELETE /api/users/account
const deleteUserAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    await user.deleteOne();
    return res.status(200).json({ message: 'Account deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route GET /api/users/favorites
const getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    return res.status(200).json(user.favorites || []);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route POST /api/users/favorites
const addFavorite = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const { pizzaId, name, price, description, type, image, base, sauce, cheese, veggies } = req.body;
    const normalizedName = String(name || '').trim().toLowerCase();
    const normalizedPizzaId = pizzaId ? String(pizzaId).trim().toLowerCase() : '';

    const exists = (user.favorites || []).some((f) => {
      const favName = String(f.name || '').trim().toLowerCase();
      const favPizzaId = f.pizzaId ? String(f.pizzaId).trim().toLowerCase() : '';
      return (normalizedName && favName === normalizedName) ||
        (normalizedPizzaId && favPizzaId === normalizedPizzaId);
    });

    if (exists) {
      return res.status(200).json(user.favorites);
    }

    user.favorites.push({
      pizzaId,
      name,
      price: Number(price),
      description,
      type: type || 'preset',
      image,
      base,
      sauce,
      cheese,
      veggies,
    });

    await user.save();
    return res.status(201).json(user.favorites);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route DELETE /api/users/favorites/:favoriteId
const removeFavorite = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const target = String(req.params.favoriteId || '').trim().toLowerCase();

    user.favorites = (user.favorites || []).filter((f) => {
      const subDocId = f._id ? String(f._id).trim().toLowerCase() : '';
      const favPizzaId = f.pizzaId ? String(f.pizzaId).trim().toLowerCase() : '';
      const favName = f.name ? String(f.name).trim().toLowerCase() : '';

      return subDocId !== target && favPizzaId !== target && favName !== target;
    });

    await user.save();
    return res.status(200).json(user.favorites);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route GET /api/users/dashboard-stats
const getUserStats = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    const totalOrders = orders.length;
    const activeOrders = orders.filter((o) => o.orderStatus !== 'Delivered');

    return res.status(200).json({
      totalOrders,
      activeOrdersCount: activeOrders.length,
      latestActiveOrder: activeOrders[0] || null,
      recentOrders: orders.slice(0, 3),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAddresses,
  addAddress,
  deleteAddress,
  setDefaultAddress,
  updateUserProfile,
  changePassword,
  deleteUserAccount,
  getFavorites,
  addFavorite,
  removeFavorite,
  getUserStats,
};