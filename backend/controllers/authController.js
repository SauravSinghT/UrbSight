const User = require('../models/User');
const OTP = require('../models/OTP');
const sendEmail = require('../utils/sendEmail');
const jwt = require('jsonwebtoken');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

exports.sendOTP = async (req, res) => {
  console.log('🚨 --- OTP REQUEST RECEIVED --- 🚨');
  
  try {
    const { email } = req.body;
    console.log('📩 Trying to send OTP to:', email);

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('❌ Failed: User already exists');
      return res.status(400).json({ message: 'User already exists. Please login.' });
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    console.log('🔢 Generated OTP:', otpCode);

    await OTP.findOneAndDelete({ email }); 
    await OTP.create({ email, otp: otpCode });

    const message = `
      <h2>Welcome to UrbSight!</h2>
      <p>Your verification code is: <strong>${otpCode}</strong></p>
      <p>This code will expire in 5 minutes.</p>
    `;

    console.log('⏳ Handing over to Nodemailer...');
    await sendEmail({ email, subject: 'UrbSight - Email Verification Code', message });
    
    console.log('✅ OTP sent successfully to', email);
    res.status(200).json({ message: 'OTP sent successfully to ' + email });
  } catch (error) {
    console.error('❌ FAILED IN CONTROLLER:', error);
    res.status(500).json({ message: 'Error sending verification email' });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const record = await OTP.findOne({ email });

    if (!record) return res.status(400).json({ message: 'OTP has expired or is invalid.' });
    if (record.otp !== otp) return res.status(400).json({ message: 'Incorrect OTP.' });

    await OTP.findByIdAndDelete(record._id);
    res.status(200).json({ message: 'Email verified successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error during verification' });
  }
};

exports.register = async (req, res) => {
  try {
    const { email, password, full_name, district, city, role } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const user = await User.create({
      fullName: full_name,
      email,
      password,
      district,
      city,
      role: role || 'user'
    });

    res.status(201).json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      token: generateToken(user._id, user.role)
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await user.comparePassword(password))) {
      res.json({
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        district: user.district,
        city: user.city,
        token: generateToken(user._id, user.role)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// ==========================================
// ADMIN ROUTES (DO NOT DELETE THIS!)
// ==========================================
exports.getCityOfficers = async (req, res) => {
  try {
    // 1. Fetch the Admin from the DB to guarantee we have their city
    const adminId = req.user._id || req.user.id;
    const adminUser = await User.findById(adminId);

    if (!adminUser || !adminUser.city) {
      return res.status(400).json({ message: "Admin city not found" });
    }

    // 2. Use a Regex to ignore uppercase/lowercase differences (e.g., "haldwani" vs "Haldwani")
    const cityRegex = new RegExp(`^${adminUser.city.trim()}$`, 'i');

    // 3. Find all users who are officers in this exact city
    const officers = await User.find({ 
      role: 'officer', 
      city: cityRegex 
    }).select('-password');

    res.status(200).json(officers);
  } catch (error) {
    console.error("Officer Fetch Error:", error);
    res.status(500).json({ message: 'Failed to fetch officers' });
  }
};