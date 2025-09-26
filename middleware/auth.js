const { verifyToken, getTokenFromHeader } = require('../utils/jwtUtils');

// Main authentication middleware
const requireAuth = async (req, res, next) => {
  try {
    const token = getTokenFromHeader(req);
    
    if (!token) {
      return res.status(401).json({
        error: 'AUTH_REQUIRED',
        message: 'Authentication token required'
      });
    }

    const { user, decoded } = await verifyToken(token);
    
    req.user = user;
    req.tokenData = decoded;
    
    next();
  } catch (error) {
    return res.status(401).json({
      error: 'INVALID_TOKEN',
      message: error.message
    });
  }
};

// Role-based access control
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'ACCESS_DENIED',
        message: 'Insufficient permissions for this action'
      });
    }
    next();
  };
};

// Hospital access validation
const requireHospitalAccess = async (req, res, next) => {
  try {
    const hospitalId = req.params.hospitalId || req.body.hospitalId;
    
    // Super admins can access all hospitals
    if (req.user.role === 'super_admin') {
      req.hospitalId = hospitalId;
      return next();
    }
    
    // Check if user has access to this hospital
    const userHospitals = req.user.hospitals.map(h => h.toString());
    
    if (!hospitalId || !userHospitals.includes(hospitalId.toString())) {
      return res.status(403).json({
        error: 'HOSPITAL_ACCESS_DENIED',
        message: 'You do not have access to this hospital'
      });
    }
    
    req.hospitalId = hospitalId;
    next();
  } catch (error) {
    res.status(500).json({
      error: 'HOSPITAL_VALIDATION_ERROR',
      message: 'Hospital access validation failed'
    });
  }
};

module.exports = {
  requireAuth,
  requireRole,
  requireHospitalAccess
};