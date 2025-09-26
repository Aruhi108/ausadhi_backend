const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  // Hospital Reference
  hospitalId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Hospital', 
    required: true 
  },
  
  // Patient & Doctor References
  patientId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Patient', 
    required: true 
  },
  doctorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Doctor', 
    required: true 
  },
  
  // Appointment Details
  appointmentId: { type: String, required: true, unique: true },
  appointmentDate: { type: Date, required: true },
  appointmentTime: { type: String, required: true },
  duration: { type: Number, default: 30 }, // minutes
  
  // Status & Type
  status: { 
    type: String, 
    enum: ['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'], 
    default: 'scheduled' 
  },
  type: { 
    type: String, 
    enum: ['consultation', 'follow-up', 'emergency', 'routine-check'], 
    default: 'consultation' 
  },
  
  // Symptoms & Reason
  symptoms: [{ type: String }],
  reason: { type: String },
  priority: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'emergency'], 
    default: 'medium' 
  },
  
  // Payment Information
  payment: {
    status: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
    amount: { type: Number, default: 0 },
    paymentMethod: { type: String },
    transactionId: { type: String }
  },
  
  // Notifications
  reminders: {
    smsSent: { type: Boolean, default: false },
    whatsappSent: { type: Boolean, default: false },
    emailSent: { type: Boolean, default: false },
    reminder24h: { type: Boolean, default: false },
    reminder1h: { type: Boolean, default: false }
  },
  
  // Cancellation Info
  cancellationReason: { type: String },
  cancelledBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  
  // Created By
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  }

}, { 
  timestamps: true 
});

// Generate appointment ID before saving
appointmentSchema.pre('save', async function(next) {
  if (!this.appointmentId) {
    const hospital = await mongoose.model('Hospital').findById(this.hospitalId);
    const count = await mongoose.model('Appointment').countDocuments({ 
      hospitalId: this.hospitalId,
      appointmentDate: { $gte: new Date().setHours(0,0,0,0) }
    });
    this.appointmentId = `${hospital.uniqueCode.toUpperCase()}_APT_${Date.now().toString(36)}`;
  }
  next();
});

// Index for efficient querying
appointmentSchema.index({ hospitalId: 1, appointmentDate: 1 });
appointmentSchema.index({ doctorId: 1, appointmentDate: 1 });
appointmentSchema.index({ patientId: 1, appointmentDate: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);