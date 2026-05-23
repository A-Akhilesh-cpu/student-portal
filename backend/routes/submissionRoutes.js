const express = require('express');
const router = express.Router();
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const {
  submitProject,
  getMySubmissions,
  getAllSubmissions,
  getSubmissionById,
  getSubmissionsByProject,
  getSubmissionVersions,
} = require('../controllers/submissionController');

// Student: submit a project (with file upload)
router.post('/', protect, authorizeRoles('student'), upload.single('file'), submitProject);

// Student: get own submissions
router.get('/my', protect, authorizeRoles('student'), getMySubmissions);

// Faculty: get all submissions
router.get('/', protect, authorizeRoles('faculty', 'admin'), getAllSubmissions);

// Get version history for a submission
router.get('/:id/versions', protect, getSubmissionVersions);

// Get single submission by ID
router.get('/:id', protect, getSubmissionById);

// Faculty: get submissions by project
router.get('/project/:projectId', protect, authorizeRoles('faculty', 'admin'), getSubmissionsByProject);

module.exports = router;