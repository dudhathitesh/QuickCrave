const Payment = require('../models/Payment');
const Order = require('../models/Order');

// @desc    Get all payments
// @route   GET /api/payments
// @access  Private/Admin
exports.getPayments = async (req, res) => {
    try {
        const payments = await Payment.find({})
            .populate('user', 'name email')
            .populate('order', 'totalAmount status')
            .sort({ createdAt: -1 });
        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create new payment record
// @route   POST /api/payments
// @access  Private
exports.createPayment = async (req, res) => {
    try {
        const { orderId, amount, paymentMethod, paymentId, status } = req.body;

        const payment = new Payment({
            user: req.user._id,
            order: orderId,
            amount,
            paymentMethod,
            paymentId,
            status: status || 'unpaid'
        });

        const createdPayment = await payment.save();
        res.status(201).json(createdPayment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
