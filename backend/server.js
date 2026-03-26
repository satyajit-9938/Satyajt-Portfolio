const express = require('express');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = 3000;

// Debug: Check if environment variables are loaded
console.log('=== Email Configuration Debug ===');
console.log('EMAIL_USER:', process.env.EMAIL_USER);
console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? `${process.env.EMAIL_PASS.substring(0, 4)}****` : 'NOT SET');
console.log('================================');

app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.post('/send', (req, res) => {
  const { name, email, message } = req.body;

  // Validate credentials before attempting to send
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error('❌ ERROR: Email credentials not set in .env file');
    return res.status(500).send('Server email configuration error');
  }

  if (process.env.EMAIL_PASS.includes('paste_your') || process.env.EMAIL_PASS.includes('password_here')) {
    console.error('❌ ERROR: You need to replace the placeholder in .env with your actual Gmail App Password');
    return res.status(500).send('Server email configuration error - placeholder password detected');
  }

  // Use explicit Gmail SMTP settings
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // use TLS
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    },
    tls: {
      rejectUnauthorized: false
    }
  });

  const mailOptions = {
    from: process.env.EMAIL_USER, // Use authenticated user as sender
    replyTo: email,
    to: process.env.EMAIL_USER,
    subject: `Portfolio Contact: ${name}`,
    text: `From: ${name} (${email})\n\n${message}`
  };

  console.log('📧 Attempting to send email...');
  transporter.sendMail(mailOptions, (err, info) => {
    if (err) {
      console.error('❌ Email sending failed:', err.message);
      if (err.code === 'EAUTH') {
        console.error('Authentication failed. Please check:');
        console.error('1. 2-Step Verification is enabled on your Google Account');
        console.error('2. You generated an App Password (not regular password)');
        console.error('3. The App Password is correctly pasted in .env file (no spaces)');
      }
      return res.status(500).send('Failed to send email. Check server logs.');
    }
    console.log('✅ Email sent successfully!');
    res.status(200).send('Message sent!');
  });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
