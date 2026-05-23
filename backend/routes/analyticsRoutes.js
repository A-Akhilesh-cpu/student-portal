const express = require('express');
const router = express.Router();
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { getAnalytics } = require('../controllers/analyticsController');

// GET /api/analytics — Faculty & Admin only
router.get('/', protect, authorizeRoles('faculty', 'admin'), getAnalytics);

module.exports = router;
