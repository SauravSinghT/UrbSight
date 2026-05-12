const express = require('express');
const router = express.Router();
const { 
  register, 
  login, 
  sendOTP, 
  verifyOTP, 
  getCityOfficers // 1. Added this import
} = require('../controllers/authController');

// 2. Import middleware to ensure only Admins can see the officer list
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);
router.post('/register', register);
router.post('/login', login);

// 3. This matches GET http://localhost:5000/api/auth/officers
// It must be named /officers to match your frontend fetch
router.get('/officers', protect, admin, getCityOfficers);

module.exports = router;