const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema({
  // Basic Info
  name: { type: String, required: true, trim: true },
  uniqueCode: { type: String, required: true, unique: true },
  description: { type: String },
  
  // Contact Information
  contact: {
    phone: { type: String, required: true },
    emergencyPhone: { type: String },
    email: { type: String, required: true },
    website: { type: String }
  },
  
  // Address
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, default: 'India' },
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  
  // Settings & Configuration
  settings: {
    appointmentDuration: { type: Number, default: 30 }, // minutes
    workingHours: {
      start: { type: String, default: '09:00' },
      end: { type: String, default: '17:00' }
    },
    daysOff: [{ type: String }], // ['Sunday', 'Public Holidays']
    maxPatientsPerDay: { type: Number, default: 100 }
  },
  
  // WhatsApp API Integration
  integrations: {
    whatsapp: {
      apiKey: { type: String },
      enabled: { type: Boolean, default: false },
      templateNamespace: { type: String }
    },
    sms: {
      provider: { type: String },
      credentials: { type: Object }
    }
  },
  
  // Subscription & Features
  subscription: {
    plan: { 
      type: String, 
      enum: ['free', 'pro', 'enterprise'], 
      default: 'free' 
    },
    expiryDate: { type: Date },
    features: {
      maxUsers: { type: Number, default: 10 },
      maxPatients: { type: Number, default: 1000 },
      whatsappMessages: { type: Number, default: 1000 }
    }
  },
  
  // Status
  isActive: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false }
}, { 
  timestamps: true 
});

// Generate unique code before saving
hospitalSchema.pre('save', function(next) {
  if (!this.uniqueCode) {
    this.uniqueCode = this.name.toLowerCase().replace(/\s+/g, '_') + '_' + Date.now().toString(36);
  }
  next();
});

module.exports = mongoose.model('Hospital', hospitalSchema);