const express = require('express');
const {
  registerPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  searchPatients
} = require('../controllers/patientController');
const { requireAuth, requireRole, requireHospitalAccess } = require('../middleware/auth');
const { validatePatientRegistration } = require('../middleware/validation');

const router = express.Router();

// All routes require authentication and hospital access
router.use(requireAuth);
router.use(requireHospitalAccess);

// Patient routes
router.post('/', validatePatientRegistration, registerPatient);
router.get('/', getPatients);
router.get('/search', searchPatients);
router.get('/:id', getPatientById);
router.put('/:id', updatePatient);
router.delete('/:id', deletePatient);

module.exports = router;