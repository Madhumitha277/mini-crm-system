const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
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
} = require('../controllers/leadController');

router.use(protect);

router.get('/stats', getStats);
router.get('/analytics', getAnalytics);

router.route('/').get(getLeads).post(createLead);

router.route('/:id').get(getLead).put(updateLead).delete(deleteLead);

router.get('/:id/activities', getLeadActivities);

router.patch('/:id/status', updateStatus);
router.patch('/:id/followup', updateFollowUp);

router.post('/:id/notes', addNote);
router.put('/:id/notes/:noteId', updateNote);
router.delete('/:id/notes/:noteId', deleteNote);

router.post('/:id/files', addFile);
router.delete('/:id/files/:fileId', deleteFile);

module.exports = router;
