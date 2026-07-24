const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, 'Note text is required'],
      trim: true,
    },
    adminName: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      trim: true,
    },
    company: {
      type: String,
      trim: true,
      default: '',
    },
    source: {
      type: String,
      enum: [
        'Website',
        'Referral',
        'Social Media',
        'Facebook',
        'Instagram',
        'LinkedIn',
        'Email',
        'Cold Call',
        'Event',
        'Advertisement',
        'Other',
      ],
      default: 'Website',
    },
    message: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'],
      default: 'New',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    assignedTo: {
      type: String,
      trim: true,
      default: 'Unassigned',
    },
    files: [
      {
        name: { type: String, required: true },
        url: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    notes: [noteSchema],
    followUpDate: {
      type: Date,
      default: null,
    },
    followUpCompleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Prevent duplicate leads with the same email (case-insensitive) at the schema level
leadSchema.index({ email: 1 }, { unique: true });

// Virtual to flag an overdue follow-up
leadSchema.virtual('isOverdue').get(function () {
  if (!this.followUpDate || this.followUpCompleted) return false;
  return new Date(this.followUpDate) < new Date();
});

leadSchema.set('toJSON', { virtuals: true });
leadSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Lead', leadSchema);
