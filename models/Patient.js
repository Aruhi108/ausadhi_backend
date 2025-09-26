const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  // Hospital Reference (Multi-tenant)
  hospitalId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Hospital', 
    required: true 
  },
  
  // Basic Information
  patientId: { type: String, required: true, unique: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  age: { type: Number },
  gender: { type: String, enum: ['male', 'female', 'other'], required: true },
  bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  
  // Contact Information
  contact: {
    phone: { type: String, required: true },
    alternatePhone: { type: String },
    email: { type: String },
    emergencyContact: {
      name: { type: String, required: true },
      relationship: { type: String, required: true },
      phone: { type: String, required: true }
    }
  },
  
  // Address
  address: {
    street: { type: String },
    city: { type: String },
    state: { type: String },
    zipCode: { type: String },
    country: { type: String, default: 'India' }
  },
  
  // Medical Information
  medicalInfo: {
    allergies: [{ type: String }],
    chronicConditions: [{ type: String }],
    currentMedications: [{ type: String }],
    bloodPressure: { type: String },
    height: { type: Number }, // in cm
    weight: { type: Number }, // in kg
    bmi: { type: Number }
  },
  
  // Identification
  idProof: {
    type: { type: String, enum: ['aadhaar', 'pan', 'driving_license', 'voter_id'] },
    number: { type: String },
    frontImage: { type: String }, // URL to uploaded image
    backImage: { type: String }
  },
  
  // Current Status
  status: { 
    type: String, 
    enum: ['active', 'inactive', 'discharged', 'deceased'], 
    default: 'active' 
  },
  isEmergency: { type: Boolean, default: false },
  
  // Assigned Doctor
  assignedDoctor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Doctor' 
  },
  
  // Registration Info
  registeredBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  
  // QR Code
  qrCode: { type: String } // URL or base64 encoded QR code
  
}, { 
  timestamps: true 
});

// Calculate age before saving
patientSchema.pre('save', function(next) {
  if (this.dateOfBirth && !this.age) {
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    this.age = today.getFullYear() - birthDate.getFullYear();
  }
  next();
});

// Generate patient ID before saving
patientSchema.pre('save', async function(next) {
  if (!this.patientId) {
    const hospital = await mongoose.model('Hospital').findById(this.hospitalId);
    const count = await mongoose.model('Patient').countDocuments({ hospitalId: this.hospitalId });
    this.patientId = `${hospital.uniqueCode.toUpperCase()}_PAT_${(count + 1).toString().padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Patient', patientSchema);