const express = require('express');
const {
  createAppointment,
  getAppointments,
  updateAppointmentStatus,
  getTodaysAppointments,
  getPatientAppointments
} = require('../controllers/appointmentController');
const { requireAuth, requireRole, requireHospitalAccess } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication and hospital access
router.use(requireAuth);
router.use(requireHospitalAccess);

// Appointment routes
router.post('/', createAppointment);
router.get('/', getAppointments);
router.get('/today', getTodaysAppointments);
router.get('/patient/:patientId', getPatientAppointments);
router.put('/:id/status', updateAppointmentStatus);

module.exports = router;