const express = require('express');
const router = express.Router();
const {
  createRazorpayOrder,
  verifyPayment,
  simulateTestPayment,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  getMyOrders,
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/create-razorpay-order', protect, createRazorpayOrder);
router.post('/verify-payment', protect, verifyPayment);
router.post('/simulate-test-payment', protect, simulateTestPayment);
router.get('/', protect, admin, getAllOrders);
// Add this line right before router.get('/:id', protect, getOrderById);
router.get('/my-orders', protect, getMyOrders);
router.get('/:id', protect, getOrderById);
router.patch('/:id/status', protect, admin, updateOrderStatus);

module.exports = router;