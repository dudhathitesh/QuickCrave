const express = require('express');
const router = express.Router();
const {
    getDashboardStats,
    getUsers,
    deleteUser
} = require('../controllers/admin.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.get('/dashboard', protect, authorize('admin'), getDashboardStats);
router.get('/users', protect, authorize('admin'), getUsers);
router.get('/agents', protect, authorize('admin'), require('../controllers/delivery.controller').getDeliveryAgents);
router.put('/users/:id/role', protect, authorize('admin'), require('../controllers/admin.controller').updateUserRole);
router.delete('/users/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
