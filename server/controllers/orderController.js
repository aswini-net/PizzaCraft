const crypto = require('crypto');
const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const razorpay = require('../config/razorpay');

const decrementStockForOrder = async (items = []) => {
  const ingredientNames = [];

  items.forEach((item) => {
    const qty = item.quantity || 1;
    if (item.base?.name) {
      for (let i = 0; i < qty; i += 1) ingredientNames.push(item.base.name);
    }
    if (item.sauce?.name) {
      for (let i = 0; i < qty; i += 1) ingredientNames.push(item.sauce.name);
    }
    if (item.cheese?.name) {
      for (let i = 0; i < qty; i += 1) ingredientNames.push(item.cheese.name);
    }
    if (Array.isArray(item.veggies)) {
      item.veggies.forEach((v) => {
        if (v?.name) {
          for (let i = 0; i < qty; i += 1) ingredientNames.push(v.name);
        }
      });
    }
  });

  if (ingredientNames.length === 0) return;

  const counts = ingredientNames.reduce((acc, name) => {
    acc[name] = (acc[name] || 0) + 1;
    return acc;
  }, {});

  await Promise.all(
    Object.entries(counts).map(([name, qty]) =>
      Inventory.findOneAndUpdate(
        { name },
        { $inc: { stock: -qty } },
        { new: true }
      )
    )
  );
};

// @route POST /api/orders/create-razorpay-order
const createRazorpayOrder = async (req, res) => {
  try {
    const { items, totalAmount } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0 || !totalAmount) {
      return res.status(400).json({ message: 'Valid order items and totalAmount are required' });
    }

    const amountInPaise = Math.round(Number(totalAmount) * 100);
    let razorpayOrderId = `order_test_${Date.now()}`;

    const hasRealKeys =
      process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      !process.env.RAZORPAY_KEY_ID.includes('dummy');

    if (hasRealKeys) {
      const rzpOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
      });
      razorpayOrderId = rzpOrder.id;
    }

    const order = await Order.create({
      user: req.user._id,
      items,
      totalAmount: Number(totalAmount),
      paymentStatus: 'Pending',
      razorpayOrderId,
      orderStatus: 'Order Received',
    });

    return res.status(201).json({
      systemOrderId: order._id,
      razorpayOrderId,
      amount: amountInPaise,
      currency: 'INR',
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route POST /api/orders/verify-payment
const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      systemOrderId,
    } = req.body;

    const order = await Order.findById(systemOrderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'dummy_secret')
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      order.paymentStatus = 'Failed';
      await order.save();
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    if (order.paymentStatus !== 'Paid') {
      order.paymentStatus = 'Paid';
      order.razorpayPaymentId = razorpay_payment_id;
      await order.save();
      await decrementStockForOrder(order.items);
    }

    return res.status(200).json({ success: true, order });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route POST /api/orders/simulate-test-payment
const simulateTestPayment = async (req, res) => {
  try {
    const { systemOrderId } = req.body;
    const order = await Order.findById(systemOrderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.paymentStatus !== 'Paid') {
      order.paymentStatus = 'Paid';
      order.razorpayPaymentId = `pay_test_${Date.now()}`;
      await order.save();
      await decrementStockForOrder(order.items);
    }

    return res.status(200).json({ success: true, systemOrderId: order._id, order });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route GET /api/orders
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    return res.status(200).json(orders);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route GET /api/orders/:id
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    return res.status(200).json(order);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route PATCH /api/orders/:id/status
const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const validStatuses = ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered'];
    if (!validStatuses.includes(orderStatus)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.orderStatus = orderStatus;
    await order.save();

    const io = req.app.get('io');
    if (io) {
      io.to(String(order._id)).emit('orderStatusUpdated', {
        orderId: String(order._id),
        status: order.orderStatus,
      });
    }

    return res.status(200).json({ message: 'Order status updated', order });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route GET /api/orders/my-orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json(orders);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Add getMyOrders to module.exports
module.exports = {
  createRazorpayOrder,
  verifyPayment,
  simulateTestPayment,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  getMyOrders,
};
