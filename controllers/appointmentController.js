const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const { sendNotification } = require('../utils/notificationService');

// Create new appointment
const createAppointment = async (req, res) => {
  try {
    const { hospitalId } = req;
    const appointmentData = { ...req.body, hospitalId };

    // Check if patient exists
    const patient = await Patient.findOne({ 
      _id: appointmentData.patientId, 
      hospitalId 
    });
    if (!patient) {
      return res.status(404).json({
        error: 'PATIENT_NOT_FOUND',
        message: 'Patient not found'
      });
    }

    // Check if doctor exists
    const doctor = await Doctor.findOne({ 
      _id: appointmentData.doctorId, 
      hospitalId 
    });
    if (!doctor) {
      return res.status(404).json({
        error: 'DOCTOR_NOT_FOUND',
        message: 'Doctor not found'
      });
    }

    // Check for time slot availability
    const existingAppointment = await Appointment.findOne({
      hospitalId,
      doctorId: appointmentData.doctorId,
      appointmentDate: appointmentData.appointmentDate,
      appointmentTime: appointmentData.appointmentTime,
      status: { $in: ['scheduled', 'confirmed'] }
    });

    if (existingAppointment) {
      return res.status(409).json({
        error: 'TIME_SLOT_BOOKED',
        message: 'This time slot is already booked'
      });
    }

    const appointment = new Appointment({
      ...appointmentData,
      createdBy: req.user._id
    });

    await appointment.save();

    // Populate references
    await appointment.populate('patientId', 'firstName lastName patientId contact');
    await appointment.populate('doctorId', 'firstName lastName specialization');
    await appointment.populate('createdBy', 'firstName lastName');

    // Send notification (optional)
    try {
      await sendNotification({
        to: patient.contact.phone,
        type: 'APPOINTMENT_CONFIRMATION',
        data: {
          patientName: `${patient.firstName} ${patient.lastName}`,
          doctorName: `${doctor.firstName} ${doctor.lastName}`,
          date: appointment.appointmentDate,
          time: appointment.appointmentTime
        }
      });
    } catch (notificationError) {
      console.error('Notification failed:', notificationError);
    }

    res.status(201).json({
      success: true,
      message: 'Appointment created successfully',
      data: { appointment }
    });

  } catch (error) {
    res.status(500).json({
      error: 'APPOINTMENT_CREATION_FAILED',
      message: error.message
    });
  }
};

// Get all appointments
const getAppointments = async (req, res) => {
  try {
    const { hospitalId } = req;
    const { page = 1, limit = 10, date, status, doctorId } = req.query;

    const filter = { hospitalId };
    if (date) filter.appointmentDate = new Date(date);
    if (status) filter.status = status;
    if (doctorId) filter.doctorId = doctorId;

    const appointments = await Appointment.find(filter)
      .populate('patientId', 'firstName lastName patientId contact')
      .populate('doctorId', 'firstName lastName specialization')
      .populate('createdBy', 'firstName lastName')
      .sort({ appointmentDate: 1, appointmentTime: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Appointment.countDocuments(filter);

    res.json({
      success: true,
      data: { appointments, total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });

  } catch (error) {
    res.status(500).json({
      error: 'FETCH_APPOINTMENTS_FAILED',
      message: error.message
    });
  }
};

// Update appointment status
const updateAppointmentStatus = async (req, res) => {
  try {
    const { hospitalId } = req;
    const { id } = req.params;
    const { status, cancellationReason } = req.body;

    const updateData = { status };
    if (cancellationReason) updateData.cancellationReason = cancellationReason;
    if (status === 'cancelled') updateData.cancelledBy = req.user._id;

    const appointment = await Appointment.findOneAndUpdate(
      { _id: id, hospitalId },
      updateData,
      { new: true, runValidators: true }
    )
    .populate('patientId', 'firstName lastName patientId contact')
    .populate('doctorId', 'firstName lastName specialization');

    if (!appointment) {
      return res.status(404).json({
        error: 'APPOINTMENT_NOT_FOUND',
        message: 'Appointment not found'
      });
    }

    res.json({
      success: true,
      message: 'Appointment status updated successfully',
      data: { appointment }
    });

  } catch (error) {
    res.status(500).json({
      error: 'UPDATE_APPOINTMENT_FAILED',
      message: error.message
    });
  }
};

// Get today's appointments
const getTodaysAppointments = async (req, res) => {
  try {
    const { hospitalId } = req;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const appointments = await Appointment.find({
      hospitalId,
      appointmentDate: today,
      status: { $in: ['scheduled', 'confirmed'] }
    })
    .populate('patientId', 'firstName lastName patientId contact')
    .populate('doctorId', 'firstName lastName specialization')
    .sort({ appointmentTime: 1 });

    res.json({
      success: true,
      data: { appointments, date: today }
    });

  } catch (error) {
    res.status(500).json({
      error: 'FETCH_APPOINTMENTS_FAILED',
      message: error.message
    });
  }
};

// Get appointments by patient
const getPatientAppointments = async (req, res) => {
  try {
    const { hospitalId } = req;
    const { patientId } = req.params;

    const appointments = await Appointment.find({
      hospitalId,
      patientId
    })
    .populate('doctorId', 'firstName lastName specialization')
    .sort({ appointmentDate: -1, appointmentTime: -1 });

    res.json({
      success: true,
      data: { appointments }
    });

  } catch (error) {
    res.status(500).json({
      error: 'FETCH_APPOINTMENTS_FAILED',
      message: error.message
    });
  }
};

module.exports = {
  createAppointment,
  getAppointments,
  updateAppointmentStatus,
  getTodaysAppointments,
  getPatientAppointments
};