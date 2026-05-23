const express = require('express');
const router = express.Router();
const {
  createEvaluation,
  updateEvaluation,
  getEvaluationBySubmission,
  getAllEvaluations,
} = require('../controllers/evaluationController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { evaluationValidation } = require('../middleware/validationMiddleware');

router.post('/', protect, authorizeRoles('faculty'), evaluationValidation, createEvaluation);
router.get('/', protect, authorizeRoles('faculty', 'admin'), getAllEvaluations);
router.put('/:id', protect, authorizeRoles('faculty'), updateEvaluation);
router.get('/submission/:submissionId', protect, getEvaluationBySubmission);

module.exports = router;