const express = require('express');
const router = express.Router();
const {
    getPayments,
    createPayment
} = require('../controllers/payment.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.route('/')
    .get(protect, authorize('admin'), getPayments)
    .post(protect, createPayment);

module.exports = router;
