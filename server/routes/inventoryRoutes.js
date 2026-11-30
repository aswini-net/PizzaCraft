const express = require('express');
const router = express.Router();
const { getInventory, updateInventoryItem } = require('../controllers/inventoryController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', protect, getInventory);
router.put('/:id', protect, admin, updateInventoryItem);

module.exports = router;