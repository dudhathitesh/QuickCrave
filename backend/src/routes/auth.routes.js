const express = require('express');
const router = express.Router();
const { 
    register, 
    login, 
    getMe, 
    forgotPassword, 
    verifyOTP, 
    resetPassword, 
    changePassword,
    updateProfile
} = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp', verifyOTP);
router.post('/reset-password', resetPassword);
router.put('/change-password', protect, changePassword);
router.put('/update-profile', protect, updateProfile);

module.exports = router;
