const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    lead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      required: true,
      index: true,
    },
    leadName: {
      type: String,
      required: true,
    },
    action: {
      type: String,
      enum: [
        'Lead Created',
        'Lead Updated',
        'Status Changed',
        'Note Added',
        'Note Updated',
        'Note Deleted',
        'Follow-up Set',
        'Follow-up Completed',
        'Lead Converted',
        'Lead Lost',
        'Lead Deleted',
      ],
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    performedBy: {
      type: String,
      default: 'Admin',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Activity', activitySchema);
