const Patient = require('../models/Patient');
const User = require('../models/User');
const { generateQRCode } = require('../utils/helpers');
const mongoose = require('mongoose');

// Register new patient
const registerPatient = async (req, res) => {
  try {
    const { hospitalId } = req;
    const patientData = { ...req.body, hospitalId };

    // Create patient
    const patient = new Patient(patientData);
    await patient.save();

    // Generate QR code
    const qrCode = await generateQRCode(patient.patientId);
    patient.qrCode = qrCode;
    await patient.save();

    // Populate patient with doctor info
    await patient.populate('assignedDoctor', 'firstName lastName specialization');
    await patient.populate('registeredBy', 'firstName lastName');

    res.status(201).json({
      success: true,
      message: 'Patient registered successfully',
      data: { patient }
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: 'DUPLICATE_PATIENT',
        message: 'Patient with similar details already exists'
      });
    }
    res.status(500).json({
      error: 'PATIENT_REGISTRATION_FAILED',
      message: error.message
    });
  }
};

// Get all patients (with filters)
const getPatients = async (req, res) => {
  try {
    const { hospitalId } = req;
    const { page = 1, limit = 10, search, status } = req.query;

    // Build filter object
    const filter = { hospitalId };
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { patientId: { $regex: search, $options: 'i' } },
        { 'contact.phone': { $regex: search, $options: 'i' } }
      ];
    }

    const patients = await Patient.find(filter)
      .populate('assignedDoctor', 'firstName lastName specialization')
      .populate('registeredBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Patient.countDocuments(filter);

    res.json({
      success: true,
      data: { patients, total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });

  } catch (error) {
    res.status(500).json({
      error: 'FETCH_PATIENTS_FAILED',
      message: error.message
    });
  }
};

// Get patient by ID
const getPatientById = async (req, res) => {
  try {
    const { hospitalId } = req;
    const { id } = req.params;

    const patient = await Patient.findOne({ _id: id, hospitalId })
      .populate('assignedDoctor', 'firstName lastName specialization department')
      .populate('registeredBy', 'firstName lastName');

    if (!patient) {
      return res.status(404).json({
        error: 'PATIENT_NOT_FOUND',
        message: 'Patient not found'
      });
    }

    res.json({
      success: true,
      data: { patient }
    });

  } catch (error) {
    res.status(500).json({
      error: 'FETCH_PATIENT_FAILED',
      message: error.message
    });
  }
};

// Update patient
const updatePatient = async (req, res) => {
  try {
    const { hospitalId } = req;
    const { id } = req.params;

    const patient = await Patient.findOneAndUpdate(
      { _id: id, hospitalId },
      req.body,
      { new: true, runValidators: true }
    ).populate('assignedDoctor', 'firstName lastName specialization');

    if (!patient) {
      return res.status(404).json({
        error: 'PATIENT_NOT_FOUND',
        message: 'Patient not found'
      });
    }

    res.json({
      success: true,
      message: 'Patient updated successfully',
      data: { patient }
    });

  } catch (error) {
    res.status(500).json({
      error: 'UPDATE_PATIENT_FAILED',
      message: error.message
    });
  }
};

// Delete patient
const deletePatient = async (req, res) => {
  try {
    const { hospitalId } = req;
    const { id } = req.params;

    const patient = await Patient.findOneAndDelete({ _id: id, hospitalId });

    if (!patient) {
      return res.status(404).json({
        error: 'PATIENT_NOT_FOUND',
        message: 'Patient not found'
      });
    }

    res.json({
      success: true,
      message: 'Patient deleted successfully'
    });

  } catch (error) {
    res.status(500).json({
      error: 'DELETE_PATIENT_FAILED',
      message: error.message
    });
  }
};

// Search patients
const searchPatients = async (req, res) => {
  try {
    const { hospitalId } = req;
    const { query } = req.query;

    const patients = await Patient.find({
      hospitalId,
      $or: [
        { firstName: { $regex: query, $options: 'i' } },
        { lastName: { $regex: query, $options: 'i' } },
        { patientId: { $regex: query, $options: 'i' } },
        { 'contact.phone': { $regex: query, $options: 'i' } }
      ]
    }).limit(10);

    res.json({
      success: true,
      data: { patients }
    });

  } catch (error) {
    res.status(500).json({
      error: 'SEARCH_PATIENTS_FAILED',
      message: error.message
    });
  }
};

module.exports = {
  registerPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  searchPatients
};