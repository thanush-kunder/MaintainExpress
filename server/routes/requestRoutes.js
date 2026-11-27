const express = require('express');
const router = express.Router();
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  assignTechnician,
  updateStatus,
  addRemark,
  getDashboardStats,
} = require('../controllers/requestController');
const { verifyToken, isManager } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Base route: /api/requests

// Overview stats for dashboard
router.get('/stats/overview', verifyToken, getDashboardStats);

// User's own requests
router.get('/my', verifyToken, getMyRequests);

// All requests (Manager only)
router.get('/', verifyToken, isManager, getAllRequests);

// Create new request (with optional image upload)
router.post('/', verifyToken, upload.single('image'), createRequest);

// Single request detail
router.get('/:id', verifyToken, getRequestById);

// Assign technician (Manager only)
router.put('/:id/assign', verifyToken, isManager, assignTechnician);

// Update status (Manager only)
router.put('/:id/status', verifyToken, isManager, updateStatus);

// Add remark (Manager or Request owner)
router.post('/:id/remarks', verifyToken, addRemark);

module.exports = router;
