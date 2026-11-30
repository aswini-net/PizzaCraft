const Review = require('../models/Review');

const normalizeKey = (value = '') => value.toString().trim().toLowerCase();

// @route POST /api/reviews
const upsertReview = async (req, res) => {
  try {
    const { pizzaKey, pizzaId, pizzaName, rating, comment } = req.body;
    const numericRating = Number(rating);
    const resolvedKey = normalizeKey(pizzaKey || pizzaId || pizzaName);

    if (!resolvedKey || !pizzaName) {
      return res.status(400).json({ message: 'Pizza identifier and name are required.' });
    }

    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    const review = await Review.findOneAndUpdate(
      { user: req.user._id, pizzaKey: resolvedKey },
      {
        user: req.user._id,
        userName: req.user.name || 'Customer',
        pizzaKey: resolvedKey,
        pizzaName: pizzaName.trim(),
        rating: numericRating,
        comment: (comment || '').trim(),
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    const stats = await Review.aggregate([
      { $match: { pizzaKey: resolvedKey } },
      {
        $group: {
          _id: '$pizzaKey',
          averageRating: { $avg: '$rating' },
          reviewCount: { $sum: 1 },
        },
      },
    ]);

    const summary = stats[0]
      ? {
          averageRating: Number(stats[0].averageRating.toFixed(1)),
          reviewCount: stats[0].reviewCount,
        }
      : { averageRating: numericRating, reviewCount: 1 };

    return res.status(201).json({ review, summary });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route GET /api/reviews/summary/all
const getReviewSummaries = async (req, res) => {
  try {
    const stats = await Review.aggregate([
      {
        $group: {
          _id: '$pizzaKey',
          averageRating: { $avg: '$rating' },
          reviewCount: { $sum: 1 },
        },
      },
    ]);

    const summaryMap = {};
    stats.forEach((row) => {
      summaryMap[row._id] = {
        averageRating: Number(row.averageRating.toFixed(1)),
        reviewCount: row.reviewCount,
      };
    });

    return res.status(200).json(summaryMap);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @route GET /api/reviews/:pizzaKey
const getReviewsByPizza = async (req, res) => {
  try {
    const key = normalizeKey(req.params.pizzaKey);
    const reviews = await Review.find({ pizzaKey: key }).sort({ createdAt: -1 });

    const count = reviews.length;
    const avg =
      count > 0
        ? Number((reviews.reduce((sum, r) => sum + Number(r.rating), 0) / count).toFixed(1))
        : null;

    return res.status(200).json({
      pizzaKey: key,
      averageRating: avg,
      reviewCount: count,
      reviews,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  upsertReview,
  getReviewSummaries,
  getReviewsByPizza,
};