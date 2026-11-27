const express = require('express');
const router = express.Router();
const {
  getTechnicians,
  getTechnicianById,
  createTechnician,
  updateTechnician,
} = require('../controllers/technicianController');
const { verifyToken, isManager } = require('../middleware/auth');

router.get('/', verifyToken, getTechnicians);
router.get('/:id', verifyToken, getTechnicianById);
router.post('/', verifyToken, isManager, createTechnician);
router.put('/:id', verifyToken, isManager, updateTechnician);

module.exports = router;
