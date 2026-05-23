const express = require('express');
const router = express.Router();
const {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { projectValidation } = require('../middleware/validationMiddleware');

router
  .route('/')
  .get(protect, getAllProjects)
  .post(protect, authorizeRoles('faculty'), projectValidation, createProject);

router
  .route('/:id')
  .get(protect, getProjectById)
  .put(protect, authorizeRoles('faculty'), projectValidation, updateProject)
  .delete(protect, authorizeRoles('faculty'), deleteProject);

module.exports = router;