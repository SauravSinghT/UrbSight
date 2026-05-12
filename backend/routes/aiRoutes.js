const express = require('express');
const router = express.Router();
const { autoAssignComplaints } = require('../controllers/aiController');
const { protect, admin } = require('../middleware/authMiddleware');

// Only Admins should be able to trigger AI dispatching
router.post('/auto-assign', protect, admin, autoAssignComplaints);

module.exports = router;