const express = require('express');
const router = express.Router();
const {
    getReviews,
    updateReviewStatus,
    deleteReview
} = require('../controllers/review.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.route('/')
    .get(protect, authorize('admin'), getReviews);

router.route('/:id')
    .put(protect, authorize('admin'), updateReviewStatus)
    .delete(protect, authorize('admin'), deleteReview);

module.exports = router;
