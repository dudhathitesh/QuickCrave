const express = require('express');
const router = express.Router();
const { saveContactMessage, getAllContactMessages } = require('../controllers/contact.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

// Public route to save a message
router.post('/', saveContactMessage);

// Private route for admin to see all messages
router.get('/', protect, authorize('admin'), getAllContactMessages);

module.exports = router;
