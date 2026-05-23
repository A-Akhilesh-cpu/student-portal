const express = require('express');
const router = express.Router();
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { checkPlagiarism } = require('../controllers/plagiarismController');

// GET /api/plagiarism/:projectId — Faculty only
router.get('/:projectId', protect, authorizeRoles('faculty', 'admin'), checkPlagiarism);

module.exports = router;
