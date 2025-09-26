const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  // Hospital Reference
  hospitalId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Hospital', 
    required: true 
  },
  
  // User Account Reference
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  
  // Professional Information
  doctorId: { type: String, required: true, unique: true },
  specialization: { type: String, required: true },
  qualifications: [{ type: String }],
  experience: { type: Number }, // in years
  licenseNumber: { type: String, required: true },
  department: { type: String, required: true },
  
  // Availability & Schedule
  availability: {
    workingDays: [{ 
      type: String, 
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] 
    }],
    workingHours: {
      start: { type: String, default: '09:00' },
      end: { type: String, default: '17:00' }
    },
    isAvailable: { type: Boolean, default: true }
  },
  
  // Contact Information
  emergencyContact: {
    name: { type: String },
    relationship: { type: String },
    phone: { type: String }
  },
  
  // Professional Details
  consultationFee: { type: Number, default: 0 },
  maxPatientsPerDay: { type: Number, default: 30 },
  currentPatientLoad: { type: Number, default: 0 },
  
  // Status
  isActive: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false },
  
  // Ratings & Reviews
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 }

}, { 
  timestamps: true 
});

// Generate doctor ID before saving
doctorSchema.pre('save', async function(next) {
  if (!this.doctorId) {
    const hospital = await mongoose.model('Hospital').findById(this.hospitalId);
    const count = await mongoose.model('Doctor').countDocuments({ hospitalId: this.hospitalId });
    this.doctorId = `${hospital.uniqueCode.toUpperCase()}_DOC_${(count + 1).toString().padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Doctor', doctorSchema);