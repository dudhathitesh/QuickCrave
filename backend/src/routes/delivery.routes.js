const express = require('express');
const router = express.Router();
const {
    signup,
    login,
    getAvailableOrders,
    getMyOrders,
    getAllOrders,
    acceptOrder,
    updateStatus,
    verifyDelivery
} = require('../controllers/delivery.controller');

router.post('/signup', signup);
router.post('/login', login);
router.get('/available-orders', getAvailableOrders);
router.get('/my-orders/:id', getMyOrders);
router.get('/all-orders', getAllOrders);
router.post('/accept/:id', acceptOrder);
router.post('/update-status/:id', updateStatus);
router.post('/verify/:id', verifyDelivery);

module.exports = router;
