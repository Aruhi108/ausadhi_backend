const qr = require('qr-image');

// Generate QR code
const generateQRCode = (data) => {
  return new Promise((resolve, reject) => {
    try {
      const qr_png = qr.imageSync(data, { type: 'png' });
      const base64 = qr_png.toString('base64');
      resolve(`data:image/png;base64,${base64}`);
    } catch (error) {
      reject(error);
    }
  });
};

// Generate unique ID
const generateUniqueId = (prefix, count) => {
  return `${prefix}_${(count + 1).toString().padStart(6, '0')}`;
};

// Format phone number
const formatPhoneNumber = (phone) => {
  return phone.replace(/\D/g, '').replace(/^(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3');
};

// Calculate age from date of birth
const calculateAge = (dob) => {
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
};

// Validate email
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Pagination helper
const getPagination = (page, size) => {
  const limit = size ? +size : 10;
  const offset = page ? (page - 1) * limit : 0;
  return { limit, offset };
};

module.exports = {
  generateQRCode,
  generateUniqueId,
  formatPhoneNumber,
  calculateAge,
  validateEmail,
  getPagination
};