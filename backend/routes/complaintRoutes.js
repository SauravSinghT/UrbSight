const express = require('express');
const router = express.Router();

const { 
  createComplaint, 
  getMyComplaints, 
  deleteComplaint,
  getAllComplaints,
  adminUpdateComplaint // Use the master update function
} = require('../controllers/complaintController');

const { protect, admin } = require('../middleware/authMiddleware');

// --- USER ROUTES ---
router.post('/', protect, createComplaint);
router.get('/my-complaints', protect, getMyComplaints);
router.delete('/:id', protect, deleteComplaint);

// --- ADMIN ROUTES ---
router.get('/', protect, admin, getAllComplaints); 

// Master "God-mode" Update: Status, Officers, Remarks
router.put('/:id', protect, admin, adminUpdateComplaint);

module.exports = router;