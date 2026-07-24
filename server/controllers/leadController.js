const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const Lead = require('../models/Lead');
const Activity = require('../models/Activity');
const logActivity = require('../utils/logActivity');

// @desc    Get all leads with search, advanced filters, sort, pagination
// @route   GET /api/leads
// @access  Private
// Query params supported:
//   search           -> matches name, email, company, phone (case-insensitive)
//   status           -> New | Contacted | Qualified | Converted | Lost
//   source           -> Website | Referral | Social Media | Facebook | Instagram | LinkedIn | Email | Cold Call | Event | Advertisement | Other
//   priority         -> Low | Medium | High
//   assignedTo       -> exact match on assigned admin/user name
//   company          -> case-insensitive partial match
//   dateFrom/dateTo  -> filters on createdAt
//   followUpFrom/followUpTo -> filters on followUpDate
//   sort             -> newest | oldest
//   page, limit      -> pagination
const getLeads = asyncHandler(async (req, res) => {
  const {
    search,
    status,
    source,
    priority,
    assignedTo,
    company,
    dateFrom,
    dateTo,
    followUpFrom,
    followUpTo,
    sort = 'newest',
    page = 1,
    limit = 10,
  } = req.query;

  const query = {};

  if (search) {
    const regex = new RegExp(search, 'i');
    query.$or = [{ name: regex }, { email: regex }, { company: regex }, { phone: regex }];
  }

  if (status) query.status = status;
  if (source) query.source = source;
  if (priority) query.priority = priority;
  if (assignedTo) query.assignedTo = assignedTo;
  if (company) query.company = new RegExp(company, 'i');

  if (dateFrom || dateTo) {
    query.createdAt = {};
    if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
    if (dateTo) query.createdAt.$lte = new Date(dateTo);
  }

  if (followUpFrom || followUpTo) {
    query.followUpDate = {};
    if (followUpFrom) query.followUpDate.$gte = new Date(followUpFrom);
    if (followUpTo) query.followUpDate.$lte = new Date(followUpTo);
  }

  const sortOption = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.max(parseInt(limit, 10) || 10, 1);
  const skip = (pageNum - 1) * limitNum;

  const [leads, total] = await Promise.all([
    Lead.find(query).sort(sortOption).skip(skip).limit(limitNum),
    Lead.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    count: leads.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum) || 1,
    data: leads,
  });
});

// @desc    Get dashboard stats (KPI cards + upcoming followups + recent activity)
// @route   GET /api/leads/stats
// @access  Private
const getStats = asyncHandler(async (req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);
  const startOfTomorrow = new Date(startOfToday);
  startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);
  const endOfTomorrow = new Date(startOfTomorrow);
  endOfTomorrow.setHours(23, 59, 59, 999);

  const [
    total,
    newCount,
    contacted,
    qualified,
    converted,
    lost,
    overdue,
    todayFollowUps,
    tomorrowFollowUps,
    recentActivity,
  ] = await Promise.all([
    Lead.countDocuments(),
    Lead.countDocuments({ status: 'New' }),
    Lead.countDocuments({ status: 'Contacted' }),
    Lead.countDocuments({ status: 'Qualified' }),
    Lead.countDocuments({ status: 'Converted' }),
    Lead.countDocuments({ status: 'Lost' }),
    Lead.countDocuments({
      followUpCompleted: false,
      followUpDate: { $ne: null, $lt: startOfToday },
    }),
    Lead.find({
      followUpCompleted: false,
      followUpDate: { $gte: startOfToday, $lte: endOfToday },
    }).select('name company followUpDate status'),
    Lead.find({
      followUpCompleted: false,
      followUpDate: { $gte: startOfTomorrow, $lte: endOfTomorrow },
    }).select('name company followUpDate status'),
    Activity.find().sort({ createdAt: -1 }).limit(15),
  ]);

  const conversionRate = total > 0 ? Number(((converted / total) * 100).toFixed(1)) : 0;

  res.status(200).json({
    success: true,
    data: {
      total,
      new: newCount,
      contacted,
      qualified,
      converted,
      lost,
      conversionRate,
      overdueFollowUps: overdue,
      todayFollowUps,
      tomorrowFollowUps,
      recentActivity,
    },
  });
});

// @desc    Get analytics data for the Analytics page
// @route   GET /api/leads/analytics
// @access  Private
const getAnalytics = asyncHandler(async (req, res) => {
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
  twelveMonthsAgo.setDate(1);
  twelveMonthsAgo.setHours(0, 0, 0, 0);

  const [total, converted, monthlyLeads, monthlyConversions, sourceBreakdown, statusBreakdown] =
    await Promise.all([
      Lead.countDocuments(),
      Lead.countDocuments({ status: 'Converted' }),
      Lead.aggregate([
        { $match: { createdAt: { $gte: twelveMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Lead.aggregate([
        { $match: { status: 'Converted', updatedAt: { $gte: twelveMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: '$updatedAt' }, month: { $month: '$updatedAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Lead.aggregate([{ $group: { _id: '$source', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      Lead.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

  const conversionRate = total > 0 ? Number(((converted / total) * 100).toFixed(1)) : 0;

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const formatMonthly = (arr) =>
    arr.map((m) => ({ label: `${monthNames[m._id.month - 1]} ${m._id.year}`, count: m.count }));

  const monthlyLeadsFormatted = formatMonthly(monthlyLeads);
  const mostActiveMonth =
    monthlyLeadsFormatted.length > 0
      ? monthlyLeadsFormatted.reduce((a, b) => (b.count > a.count ? b : a))
      : null;

  // Weekly stats - last 8 weeks of lead creation
  const eightWeeksAgo = new Date();
  eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56);
  const weeklyLeads = await Lead.aggregate([
    { $match: { createdAt: { $gte: eightWeeksAgo } } },
    {
      $group: {
        _id: { week: { $week: '$createdAt' }, year: { $year: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.week': 1 } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      total,
      converted,
      conversionRate,
      monthlyLeads: monthlyLeadsFormatted,
      monthlyConversions: formatMonthly(monthlyConversions),
      topSources: sourceBreakdown.map((s) => ({ source: s._id, count: s.count })),
      statusFunnel: statusBreakdown.map((s) => ({ status: s._id, count: s.count })),
      weeklyLeads: weeklyLeads.map((w) => ({ label: `Week ${w._id.week}`, count: w.count })),
      mostActiveMonth,
    },
  });
});

// @desc    Get single lead
// @route   GET /api/leads/:id
// @access  Private
const getLead = asyncHandler(async (req, res, next) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    return next(new ErrorResponse('Lead not found', 404));
  }
  res.status(200).json({ success: true, data: lead });
});

// @desc    Get activity timeline for a single lead
// @route   GET /api/leads/:id/activities
// @access  Private
const getLeadActivities = asyncHandler(async (req, res, next) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    return next(new ErrorResponse('Lead not found', 404));
  }
  const activities = await Activity.find({ lead: lead._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: activities });
});

// @desc    Create new lead
// @route   POST /api/leads
// @access  Private
const createLead = asyncHandler(async (req, res, next) => {
  const { name, email, phone, company, source, message, priority, assignedTo } = req.body;

  if (!name || !email) {
    return next(new ErrorResponse('Name and email are required', 400));
  }

  const existing = await Lead.findOne({ email: email.toLowerCase() });
  if (existing) {
    return next(new ErrorResponse('A lead with this email already exists', 400));
  }

  const lead = await Lead.create({
    name,
    email,
    phone,
    company,
    source,
    message,
    priority,
    assignedTo,
  });

  await logActivity({
    lead,
    action: 'Lead Created',
    description: `${lead.name} was added as a new lead`,
    performedBy: req.admin?.name,
  });

  res.status(201).json({ success: true, data: lead });
});

// @desc    Update lead
// @route   PUT /api/leads/:id
// @access  Private
const updateLead = asyncHandler(async (req, res, next) => {
  let lead = await Lead.findById(req.params.id);
  if (!lead) {
    return next(new ErrorResponse('Lead not found', 404));
  }

  const { name, email, phone, company, source, message, priority, assignedTo } = req.body;

  if (email && email.toLowerCase() !== lead.email) {
    const existing = await Lead.findOne({ email: email.toLowerCase() });
    if (existing) {
      return next(new ErrorResponse('Another lead already uses this email', 400));
    }
  }

  if (name !== undefined) lead.name = name;
  if (email !== undefined) lead.email = email;
  if (phone !== undefined) lead.phone = phone;
  if (company !== undefined) lead.company = company;
  if (source !== undefined) lead.source = source;
  if (message !== undefined) lead.message = message;
  if (priority !== undefined) lead.priority = priority;
  if (assignedTo !== undefined) lead.assignedTo = assignedTo;

  await lead.save();

  await logActivity({
    lead,
    action: 'Lead Updated',
    description: `${lead.name}'s details were updated`,
    performedBy: req.admin?.name,
  });

  res.status(200).json({ success: true, data: lead });
});

// @desc    Delete lead
// @route   DELETE /api/leads/:id
// @access  Private
const deleteLead = asyncHandler(async (req, res, next) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    return next(new ErrorResponse('Lead not found', 404));
  }

  await logActivity({
    lead,
    action: 'Lead Deleted',
    description: `${lead.name} was removed from the CRM`,
    performedBy: req.admin?.name,
  });

  await lead.deleteOne();
  res.status(200).json({ success: true, data: {} });
});

// @desc    Update lead status
// @route   PATCH /api/leads/:id/status
// @access  Private
const updateStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;
  const validStatuses = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];

  if (!validStatuses.includes(status)) {
    return next(new ErrorResponse('Invalid status value', 400));
  }

  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    return next(new ErrorResponse('Lead not found', 404));
  }

  const previousStatus = lead.status;
  lead.status = status;
  await lead.save();

  await logActivity({
    lead,
    action: status === 'Converted' ? 'Lead Converted' : status === 'Lost' ? 'Lead Lost' : 'Status Changed',
    description: `Status changed from ${previousStatus} to ${status}`,
    performedBy: req.admin?.name,
  });

  res.status(200).json({ success: true, data: lead });
});

// @desc    Set / update follow-up date
// @route   PATCH /api/leads/:id/followup
// @access  Private
const updateFollowUp = asyncHandler(async (req, res, next) => {
  const { followUpDate, followUpCompleted } = req.body;

  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    return next(new ErrorResponse('Lead not found', 404));
  }

  if (followUpDate !== undefined) lead.followUpDate = followUpDate;
  if (followUpCompleted !== undefined) lead.followUpCompleted = followUpCompleted;

  await lead.save();

  await logActivity({
    lead,
    action: followUpCompleted ? 'Follow-up Completed' : 'Follow-up Set',
    description: followUpCompleted
      ? `Follow-up for ${lead.name} marked complete`
      : `Follow-up for ${lead.name} set for ${new Date(followUpDate).toLocaleDateString('en-IN')}`,
    performedBy: req.admin?.name,
  });

  res.status(200).json({ success: true, data: lead });
});

// @desc    Add a note to a lead
// @route   POST /api/leads/:id/notes
// @access  Private
const addNote = asyncHandler(async (req, res, next) => {
  const { text } = req.body;

  if (!text || !text.trim()) {
    return next(new ErrorResponse('Note text is required', 400));
  }

  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    return next(new ErrorResponse('Lead not found', 404));
  }

  lead.notes.push({ text, adminName: req.admin.name });
  await lead.save();

  await logActivity({
    lead,
    action: 'Note Added',
    description: text.length > 80 ? `${text.slice(0, 80)}...` : text,
    performedBy: req.admin?.name,
  });

  res.status(201).json({ success: true, data: lead });
});

// @desc    Update a note
// @route   PUT /api/leads/:id/notes/:noteId
// @access  Private
const updateNote = asyncHandler(async (req, res, next) => {
  const { text } = req.body;

  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    return next(new ErrorResponse('Lead not found', 404));
  }

  const note = lead.notes.id(req.params.noteId);
  if (!note) {
    return next(new ErrorResponse('Note not found', 404));
  }

  if (text !== undefined) note.text = text;

  await lead.save();

  await logActivity({
    lead,
    action: 'Note Updated',
    description: 'A note was edited',
    performedBy: req.admin?.name,
  });

  res.status(200).json({ success: true, data: lead });
});

// @desc    Delete a note
// @route   DELETE /api/leads/:id/notes/:noteId
// @access  Private
const deleteNote = asyncHandler(async (req, res, next) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    return next(new ErrorResponse('Lead not found', 404));
  }

  const note = lead.notes.id(req.params.noteId);
  if (!note) {
    return next(new ErrorResponse('Note not found', 404));
  }

  note.deleteOne();
  await lead.save();

  await logActivity({
    lead,
    action: 'Note Deleted',
    description: 'A note was removed',
    performedBy: req.admin?.name,
  });

  res.status(200).json({ success: true, data: lead });
});

// @desc    Attach a file reference (name + URL) to a lead
// @route   POST /api/leads/:id/files
// @access  Private
const addFile = asyncHandler(async (req, res, next) => {
  const { name, url } = req.body;

  if (!name || !url) {
    return next(new ErrorResponse('File name and URL are required', 400));
  }

  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    return next(new ErrorResponse('Lead not found', 404));
  }

  lead.files.push({ name, url });
  await lead.save();

  await logActivity({
    lead,
    action: 'Lead Updated',
    description: `File attached: ${name}`,
    performedBy: req.admin?.name,
  });

  res.status(201).json({ success: true, data: lead });
});

// @desc    Remove a file reference from a lead
// @route   DELETE /api/leads/:id/files/:fileId
// @access  Private
const deleteFile = asyncHandler(async (req, res, next) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    return next(new ErrorResponse('Lead not found', 404));
  }

  const file = lead.files.id(req.params.fileId);
  if (!file) {
    return next(new ErrorResponse('File not found', 404));
  }

  file.deleteOne();
  await lead.save();

  res.status(200).json({ success: true, data: lead });
});

module.exports = {
  getLeads,
  getStats,
  getAnalytics,
  getLead,
  getLeadActivities,
  createLead,
  updateLead,
  deleteLead,
  updateStatus,
  updateFollowUp,
  addNote,
  updateNote,
  deleteNote,
  addFile,
  deleteFile,
};
