const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

// Create doctor profile
const createDoctor = async (req, res) => {
  try {
    const { hospitalId } = req;
    const { userId, specialization, qualifications, experience, licenseNumber, department } = req.body;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        error: 'USER_NOT_FOUND',
        message: 'User not found'
      });
    }

    // Check if doctor already exists
    const existingDoctor = await Doctor.findOne({ userId, hospitalId });
    if (existingDoctor) {
      return res.status(409).json({
        error: 'DOCTOR_EXISTS',
        message: 'Doctor profile already exists for this user'
      });
    }

    const doctor = new Doctor({
      hospitalId,
      userId,
      specialization,
      qualifications,
      experience,
      licenseNumber,
      department
    });

    await doctor.save();
    await doctor.populate('userId', 'firstName lastName email phone');

    res.status(201).json({
      success: true,
      message: 'Doctor profile created successfully',
      data: { doctor }
    });

  } catch (error) {
    res.status(500).json({
      error: 'DOCTOR_CREATION_FAILED',
      message: error.message
    });
  }
};

// Get all doctors
const getDoctors = async (req, res) => {
  try {
    const { hospitalId } = req;
    const { department, specialization } = req.query;

    const filter = { hospitalId, isActive: true };
    if (department) filter.department = department;
    if (specialization) filter.specialization = specialization;

    const doctors = await Doctor.find(filter)
      .populate('userId', 'firstName lastName email phone gender dateOfBirth')
      .sort({ 'userId.firstName': 1 });

    res.json({
      success: true,
      data: { doctors }
    });

  } catch (error) {
    res.status(500).json({
      error: 'FETCH_DOCTORS_FAILED',
      message: error.message
    });
  }
};

// Get doctor by ID
const getDoctorById = async (req, res) => {
  try {
    const { hospitalId } = req;
    const { id } = req.params;

    const doctor = await Doctor.findOne({ _id: id, hospitalId })
      .populate('userId', 'firstName lastName email phone gender dateOfBirth address');

    if (!doctor) {
      return res.status(404).json({
        error: 'DOCTOR_NOT_FOUND',
        message: 'Doctor not found'
      });
    }

    // Get today's appointments
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todaysAppointments = await Appointment.find({
      hospitalId,
      doctorId: id,
      appointmentDate: today,
      status: { $in: ['scheduled', 'confirmed'] }
    })
    .populate('patientId', 'firstName lastName patientId')
    .sort({ appointmentTime: 1 });

    res.json({
      success: true,
      data: { doctor, todaysAppointments }
    });

  } catch (error) {
    res.status(500).json({
      error: 'FETCH_DOCTOR_FAILED',
      message: error.message
    });
  }
};

// Update doctor availability
const updateDoctorAvailability = async (req, res) => {
  try {
    const { hospitalId } = req;
    const { id } = req.params;
    const { workingDays, workingHours, isAvailable } = req.body;

    const doctor = await Doctor.findOneAndUpdate(
      { _id: id, hospitalId },
      { 
        'availability.workingDays': workingDays,
        'availability.workingHours': workingHours,
        'availability.isAvailable': isAvailable
      },
      { new: true, runValidators: true }
    ).populate('userId', 'firstName lastName');

    if (!doctor) {
      return res.status(404).json({
        error: 'DOCTOR_NOT_FOUND',
        message: 'Doctor not found'
      });
    }

    res.json({
      success: true,
      message: 'Doctor availability updated successfully',
      data: { doctor }
    });

  } catch (error) {
    res.status(500).json({
      error: 'UPDATE_DOCTOR_FAILED',
      message: error.message
    });
  }
};

// Get doctor statistics
const getDoctorStats = async (req, res) => {
  try {
    const { hospitalId } = req;
    const { id } = req.params;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const stats = await Appointment.aggregate([
      {
        $match: {
          hospitalId: new mongoose.Types.ObjectId(hospitalId),
          doctorId: new mongoose.Types.ObjectId(id),
          appointmentDate: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalAppointments = await Appointment.countDocuments({
      hospitalId,
      doctorId: id
    });

    res.json({
      success: true,
      data: { stats, totalAppointments }
    });

  } catch (error) {
    res.status(500).json({
      error: 'FETCH_STATS_FAILED',
      message: error.message
    });
  }
};

module.exports = {
  createDoctor,
  getDoctors,
  getDoctorById,
  updateDoctorAvailability,
  getDoctorStats
};