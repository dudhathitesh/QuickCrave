const Review = require('../models/Review');
const Product = require('../models/Product');

// @desc    Get all reviews for admin
// @route   GET /api/reviews
// @access  Private/Admin
exports.getReviews = async (req, res) => {
    try {
        const reviews = await Review.find({})
            .populate('user', 'name email')
            .populate('product', 'name category')
            .sort({ createdAt: -1 });
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update review status (e.g., hide/show)
// @route   PUT /api/reviews/:id
// @access  Private/Admin
exports.updateReviewStatus = async (req, res) => {
    try {
        const { isActive } = req.body;
        const review = await Review.findById(req.params.id);

        if (review) {
            review.isActive = isActive;
            await review.save();
            res.json(review);
        } else {
            res.status(404).json({ message: 'Review not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private/Admin
exports.deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (review) {
            const productId = review.product;
            await review.remove();

            // Recalculate product rating
            const product = await Product.findById(productId);
            if (product) {
                const reviews = await Review.find({ product: productId, isActive: true });
                product.numReviews = reviews.length;
                product.rating = reviews.length > 0
                    ? reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length
                    : 0;
                await product.save();
            }

            res.json({ message: 'Review removed' });
        } else {
            res.status(404).json({ message: 'Review not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
