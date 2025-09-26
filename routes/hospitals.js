const express = require('express');
const {
  createHospital,
  getHospitals,
  getHospitalById,
  updateHospital,
  deleteHospital
} = require('../controllers/hospitalController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// Hospital routes
router.post('/', requireRole(['super_admin']), createHospital);
router.get('/', getHospitals);
router.get('/:id', getHospitalById);
router.put('/:id', requireRole(['super_admin']), updateHospital);
router.delete('/:id', requireRole(['super_admin']), deleteHospital);

module.exports = router;