const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/addresses', protect, getAddresses);
router.post('/addresses', protect, addAddress);
router.delete('/addresses/:addressId', protect, deleteAddress);
router.put('/addresses/:addressId/default', protect, setDefaultAddress);

router.put('/profile', protect, updateUserProfile);
router.put('/change-password', protect, changePassword);
router.delete('/account', protect, deleteUserAccount);

router.get('/favorites', protect, getFavorites);
router.post('/favorites', protect, addFavorite);
router.delete('/favorites/:favoriteId', protect, removeFavorite);
router.get('/dashboard-stats', protect, getUserStats);

module.exports = router;