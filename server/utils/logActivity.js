const Activity = require('../models/Activity');

// Fire-and-log helper. Never throws - a logging failure should not break the main request.
const logActivity = async ({ lead, action, description = '', performedBy = 'Admin' }) => {
  try {
    await Activity.create({
      lead: lead._id,
      leadName: lead.name,
      action,
      description,
      performedBy,
    });
  } catch (err) {
    console.error('Failed to log activity:', err.message);
  }
};

module.exports = logActivity;
