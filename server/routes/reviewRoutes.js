const express = require('express');
const router = express.Router();
const {
  upsertReview,
  getReviewSummaries,
  getReviewsByPizza,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, upsertReview);
router.get('/summary/all', getReviewSummaries);
router.get('/:pizzaKey', getReviewsByPizza);

module.exports = router;