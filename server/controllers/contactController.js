const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const Lead = require('../models/Lead');

// @desc    Public endpoint - website contact form submits here, creates a Lead automatically
// @route   POST /api/contact
// @access  Public
const submitContactForm = asyncHandler(async (req, res, next) => {
  const { name, email, phone, company, message, source } = req.body;

  if (!name || !email) {
    return next(new ErrorResponse('Name and email are required', 400));
  }

  const emailRegex = /^\S+@\S+\.\S+$/;
  if (!emailRegex.test(email)) {
    return next(new ErrorResponse('Please provide a valid email address', 400));
  }

  const existing = await Lead.findOne({ email: email.toLowerCase() });
  if (existing) {
    // Instead of rejecting, append a note so no submission is lost, and avoid duplicate lead records
    existing.notes.push({
      text: `Re-submitted contact form: ${message || 'No message provided'}`,
      adminName: 'System',
    });
    await existing.save();
    return res.status(200).json({
      success: true,
      message: 'Thanks! We already have your details and have logged your latest message.',
    });
  }

  const lead = await Lead.create({
    name,
    email,
    phone,
    company,
    message,
    source: source || 'Website',
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out. Our team will get back to you shortly.',
    data: { id: lead._id },
  });
});

module.exports = { submitContactForm };
