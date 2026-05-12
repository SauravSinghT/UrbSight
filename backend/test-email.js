require('dotenv').config();
const nodemailer = require('nodemailer');

async function testEmail() {
  console.log('⏳ Attempting to send email...');
  console.log('📧 Using Email:', process.env.EMAIL_USER);
  
  // Checking if the password loaded (without printing the actual password)
  if (!process.env.EMAIL_PASS) {
    console.error('❌ ERROR: EMAIL_PASS is missing from .env');
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'Gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // We will send a test email to YOURSELF to make sure it works
    await transporter.sendMail({
      from: `"UrbSight Test" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER, 
      subject: 'UrbSight Nodemailer Test',
      text: 'If you are reading this, your email configuration is working perfectly!'
    });

    console.log('✅ SUCCESS! The email was sent.');
  } catch (error) {
    console.error('❌ FAILED to send email.');
    console.error('Exact Error:', error.message);
  }
}

testEmail();