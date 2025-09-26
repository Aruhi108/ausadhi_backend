const express = require('express');
const {
  createDoctor,
  getDoctors,
  getDoctorById,
  updateDoctorAvailability,
  getDoctorStats
} = require('../controllers/doctorController');
const { requireAuth, requireRole, requireHospitalAccess } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication and hospital access
router.use(requireAuth);
router.use(requireHospitalAccess);

// Doctor routes
router.post('/', createDoctor);
router.get('/', getDoctors);
router.get('/:id', getDoctorById);
router.get('/:id/stats', getDoctorStats);
router.put('/:id/availability', updateDoctorAvailability);

module.exports = router;