const express = require('express');
const router = express.Router();
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const {
  getAllUsers,
  deleteUser,
  updateUserRole,
  getAdminStats,
  getAllProjectsAdmin,
  deleteProjectAdmin,
} = require('../controllers/adminController');

// All routes require admin role
router.use(protect, authorizeRoles('admin'));

// Stats
router.get('/stats', getAdminStats);

// Users
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/role', updateUserRole);

// Projects
router.get('/projects', getAllProjectsAdmin);
router.delete('/projects/:id', deleteProjectAdmin);

module.exports = router;
