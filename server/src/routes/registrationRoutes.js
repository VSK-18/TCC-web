const express = require('express');
const router = express.Router();
const Registration = require('../models/Registration');
const { protect } = require('../middleware/auth');
const { sendNotificationEmail } = require('../config/email');

router.post('/', async (req, res) => {
  const { studentName, parentName, email, phone, age, grade, program, school, message } = req.body;
  try {
    const registration = new Registration({
      studentName,
      parentName,
      email,
      phone,
      age,
      grade,
      program,
      school,
      message
    });
    await registration.save();

    const adminEmailHtml = `
      <h2>New Program Registration Received</h2>
      <p><strong>Program:</strong> ${program}</p>
      <p><strong>Student Name:</strong> ${studentName}</p>
      <p><strong>Parent Name:</strong> ${parentName}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Phone:</strong> ${phone}</p>
      <p><strong>Age:</strong> ${age} | <strong>Grade:</strong> ${grade}</p>
      <p><strong>School:</strong> ${school || 'Not specified'}</p>
      <p><strong>Message/Notes:</strong> ${message || 'None'}</p>
    `;
    await sendNotificationEmail({
      to: process.env.ADMIN_EMAIL || 'admin@thecuriouscreators.com',
      subject: `New Program Registration - ${program}`,
      html: adminEmailHtml
    });

    const userEmailHtml = `
      <h2>Dear ${parentName},</h2>
      <p>Thank you for registering <strong>${studentName}</strong> for our <strong>${program}</strong> program at <strong>The Curious Creators</strong>!</p>
      <p>We are excited to guide them on their journey of discovery and invention. A mentor will contact you shortly with the schedule details, curriculum layout, and fee structure (if applicable).</p>
      <p>Here are your registration details:</p>
      <ul>
        <li><strong>Program:</strong> ${program}</li>
        <li><strong>Student Name:</strong> ${studentName}</li>
        <li><strong>Age / Grade:</strong> ${age} / ${grade}</li>
        <li><strong>Phone:</strong> ${phone}</li>
      </ul>
      <p>Be Curious.<br/><strong>The Curious Creators Team</strong></p>
    `;
    await sendNotificationEmail({
      to: email,
      subject: `Registration Confirmed - The Curious Creators`,
      html: userEmailHtml
    });

    res.status(201).json({ message: 'Registration submitted successfully', registration });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting registration', error: error.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const registrations = await Registration.find().sort({ createdAt: -1 });
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching registrations', error: error.message });
  }
});

router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const registration = await Registration.findById(req.params.id);
    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }
    registration.status = status;
    await registration.save();
    res.json(registration);
  } catch (error) {
    res.status(500).json({ message: 'Error updating status', error: error.message });
  }
});

module.exports = router;
