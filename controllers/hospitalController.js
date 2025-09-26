const Hospital = require('../models/Hospital');
const User = require('../models/User');

// Create new hospital
const createHospital = async (req, res) => {
  try {
    const hospital = new Hospital(req.body);
    await hospital.save();
    
    res.status(201).json({
      success: true,
      message: 'Hospital created successfully',
      data: { hospital }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: 'DUPLICATE_HOSPITAL',
        message: 'Hospital with this name or code already exists'
      });
    }
    res.status(500).json({
      error: 'HOSPITAL_CREATION_FAILED',
      message: error.message
    });
  }
};

// Get all hospitals
const getHospitals = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    
    const filter = { isActive: true };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { uniqueCode: { $regex: search, $options: 'i' } }
      ];
    }

    const hospitals = await Hospital.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Hospital.countDocuments(filter);

    res.json({
      success: true,
      data: { hospitals, total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({
      error: 'FETCH_HOSPITALS_FAILED',
      message: error.message
    });
  }
};

// Get hospital by ID
const getHospitalById = async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    
    if (!hospital) {
      return res.status(404).json({
        error: 'HOSPITAL_NOT_FOUND',
        message: 'Hospital not found'
      });
    }

    // Get hospital statistics
    const userCount = await User.countDocuments({ hospitals: req.params.id });
    const doctorCount = await User.countDocuments({ 
      hospitals: req.params.id, 
      role: 'doctor' 
    });

    res.json({
      success: true,
      data: { 
        hospital,
        stats: {
          totalUsers: userCount,
          totalDoctors: doctorCount
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      error: 'FETCH_HOSPITAL_FAILED',
      message: error.message
    });
  }
};

// Update hospital
const updateHospital = async (req, res) => {
  try {
    const hospital = await Hospital.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!hospital) {
      return res.status(404).json({
        error: 'HOSPITAL_NOT_FOUND',
        message: 'Hospital not found'
      });
    }

    res.json({
      success: true,
      message: 'Hospital updated successfully',
      data: { hospital }
    });
  } catch (error) {
    res.status(500).json({
      error: 'UPDATE_HOSPITAL_FAILED',
      message: error.message
    });
  }
};

// Delete hospital (soft delete)
const deleteHospital = async (req, res) => {
  try {
    const hospital = await Hospital.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!hospital) {
      return res.status(404).json({
        error: 'HOSPITAL_NOT_FOUND',
        message: 'Hospital not found'
      });
    }

    res.json({
      success: true,
      message: 'Hospital deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      error: 'DELETE_HOSPITAL_FAILED',
      message: error.message
    });
  }
};

module.exports = {
  createHospital,
  getHospitals,
  getHospitalById,
  updateHospital,
  deleteHospital
};