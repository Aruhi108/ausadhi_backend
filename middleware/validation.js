const Joi = require('joi');

// User registration validation
const validateUserRegistration = (req, res, next) => {
  const schema = Joi.object({
    firstName: Joi.string().min(2).max(50).required(),
    lastName: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    phone: Joi.string().pattern(/^[0-9]{10}$/).required(),
    role: Joi.string().valid(
      'patient', 'doctor', 'receptionist', 'care_manager', 'hospital_admin', 'super_admin'
    ).required(),
    hospitals: Joi.array().items(Joi.string()),
    dateOfBirth: Joi.date(),
    gender: Joi.string().valid('male', 'female', 'other')
  });

  const { error } = schema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      details: error.details.map(d => d.message)
    });
  }
  
  next();
};

// Login validation
const validateLogin = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  });

  const { error } = schema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      details: error.details.map(d => d.message)
    });
  }
  
  next();
};

// Patient registration validation
const validatePatientRegistration = (req, res, next) => {
  const schema = Joi.object({
    firstName: Joi.string().min(2).max(50).required(),
    lastName: Joi.string().min(2).max(50).required(),
    dateOfBirth: Joi.date().required(),
    gender: Joi.string().valid('male', 'female', 'other').required(),
    bloodGroup: Joi.string().valid('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
    contact: Joi.object({
      phone: Joi.string().pattern(/^[0-9]{10}$/).required(),
      alternatePhone: Joi.string().pattern(/^[0-9]{10}$/),
      email: Joi.string().email(),
      emergencyContact: Joi.object({
        name: Joi.string().required(),
        relationship: Joi.string().required(),
        phone: Joi.string().pattern(/^[0-9]{10}$/).required()
      }).required()
    }).required(),
    address: Joi.object({
      street: Joi.string(),
      city: Joi.string(),
      state: Joi.string(),
      zipCode: Joi.string(),
      country: Joi.string().default('India')
    })
  });

  const { error } = schema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      details: error.details.map(d => d.message)
    });
  }
  
  next();
};

module.exports = {
  validateUserRegistration,
  validateLogin,
  validatePatientRegistration
};