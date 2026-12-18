const express = require('express');
const router = express.Router();
const Enquiry = require('../models/Enquiry');
const { protect } = require('../middleware/auth');
const { sendNotificationEmail } = require('../config/email');

router.post('/', async (req, res) => {
  const { name, email, phone, school, message } = req.body;
  try {
    const enquiry = new Enquiry({ name, email, phone, school, message });
    await enquiry.save();

    const adminEmailHtml = `
      <h2>New Contact Enquiry Received</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Phone:</strong> ${phone}</p>
      <p><strong>School:</strong> ${school || 'Not specified'}</p>
      <p><strong>Message:</strong></p>
      <blockquote style="background-color: #f7f9fc; padding: 10px; border-left: 4px solid #2563eb;">
        ${message}
      </blockquote>
    `;
    await sendNotificationEmail({
      to: process.env.ADMIN_EMAIL || 'admin@thecuriouscreators.com',
      subject: 'New STEM Enquiry - The Curious Creators',
      html: adminEmailHtml
    });

    const userEmailHtml = `
      <h2>Hello ${name},</h2>
      <p>Thank you for reaching out to <strong>The Curious Creators</strong>! We have received your enquiry and our team will connect with you shortly.</p>
      <p><strong>Your Message:</strong></p>
      <blockquote style="background-color: #f7f9fc; padding: 10px; border-left: 4px solid #2563eb;">
        ${message}
      </blockquote>
      <p>Be Curious.<br/><strong>The Curious Creators Team</strong></p>
    `;
    await sendNotificationEmail({
      to: email,
      subject: 'Thank You for Contacting The Curious Creators',
      html: userEmailHtml
    });

    res.status(201).json({ message: 'Enquiry submitted successfully', enquiry });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting enquiry', error: error.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 });
    res.json(enquiries);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching enquiries', error: error.message });
  }
});

router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    enquiry.status = status;
    await enquiry.save();
    res.json(enquiry);
  } catch (error) {
    res.status(500).json({ message: 'Error updating status', error: error.message });
  }
});

module.exports = router;
