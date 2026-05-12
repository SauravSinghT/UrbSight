const Complaint = require('../models/Complaint');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

// ==========================================
// USER ROUTES
// ==========================================

// @desc    Get logged in user's complaints
// @route   GET /api/complaints/my-complaints
// @access  Private
exports.getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(complaints);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch complaints' });
  }
};

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private (Logged in users only)
exports.createComplaint = async (req, res) => {
  try {
    const { category, location, description, photo } = req.body;

    // Create the complaint
    const complaint = await Complaint.create({
      user: req.user._id, // Got this from the authMiddleware
      category,
      location,
      description,
      photo
    });

    // Send a confirmation email to the user
    const message = `
      <h2>Complaint Received</h2>
      <p>Hello ${req.user.fullName},</p>
      <p>We have successfully received your complaint regarding <strong>${category}</strong> at <strong>${location}</strong>.</p>
      <p>Your complaint ID is: <strong>${complaint._id}</strong></p>
      <p>It is currently pending verification. We will notify you when its status changes.</p>
    `;

    // Try to send email, but don't fail the whole request if email fails
    try {
      await sendEmail({
        email: req.user.email,
        subject: 'UrbSight - Complaint Received',
        message,
      });
    } catch (emailError) {
      console.log('Email could not be sent, but complaint was saved.', emailError);
    }

    res.status(201).json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to file complaint' });
  }
};

// @desc    Delete a complaint
// @route   DELETE /api/complaints/:id
// @access  Private
exports.deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Security Check: Make sure the logged-in user owns this complaint
    if (complaint.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to delete this complaint' });
    }

    await complaint.deleteOne();

    res.status(200).json({ id: req.params.id, message: 'Complaint deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete complaint' });
  }
};


// ==========================================
// ADMIN ROUTES
// ==========================================

// @desc    Get ALL complaints (City-Specific Admin)
// @route   GET /api/complaints
// @access  Private/Admin
exports.getAllComplaints = async (req, res) => {
  try {
    console.log("DEBUG: Admin Route Hit!");
    
    // Fetch EVERYTHING without any filters
    const allComplaints = await Complaint.find({})
      .populate('user', 'fullName email city')
      .sort({ createdAt: -1 });

    console.log(`DEBUG: Found ${allComplaints.length} complaints in total.`);
    
    // Send it all back. No filtering allowed for now.
    res.status(200).json(allComplaints);
    
  } catch (error) {
    console.error("DEBUG ERROR:", error);
    res.status(500).json({ message: 'Server exploded' });
  }
};

// Ensure this is the only update function you use
exports.adminUpdateComplaint = async (req, res) => {
  try {
    const { status, assignedOfficer, adminRemarks } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (status) complaint.status = status;
    if (assignedOfficer) complaint.assignedOfficer = assignedOfficer;
    if (adminRemarks) complaint.adminRemarks = adminRemarks;

    const saved = await complaint.save();
    const populated = await Complaint.findById(saved._id).populate('user', 'fullName email city');
    
    res.status(200).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Update failed' });
  }
};

// @desc    Update complaint status & assignment (Admin only)
// @route   PUT /api/complaints/:id
// @access  Private/Admin
exports.updateComplaint = async (req, res) => {
  try {
    const { status, officer, expectedDate } = req.body;
    
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    // Update fields if they were provided
    if (status) complaint.status = status;
    if (officer) complaint.officer = officer;
    if (expectedDate) complaint.expectedDate = expectedDate;

    const updatedComplaint = await complaint.save();
    res.status(200).json(updatedComplaint);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update complaint' });
  }
};
exports.adminUpdateComplaint = async (req, res) => {
  try {
    const { status, assignedOfficer, adminRemarks, priority } = req.body;

    // Find the complaint first
    let complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Security Check: You could also verify if the admin's city matches 
    // the complaint user's city here if you want extra strictness.

    // Update fields only if they are provided in the request
    if (status) complaint.status = status;
    if (assignedOfficer) complaint.assignedOfficer = assignedOfficer;
    if (adminRemarks) complaint.adminRemarks = adminRemarks;
    if (priority) complaint.priority = priority;

    // Logic: If an officer is assigned, force status to "In Progress"
    if (assignedOfficer && !status) {
      complaint.status = 'In Progress';
    }

    // Logic: If status is Resolved, set a timestamp
    if (status === 'Resolved') {
      complaint.resolvedAt = Date.now();
    }

    const updatedComplaint = await complaint.save();

    // Populate user info back before sending to frontend
    const populated = await Complaint.findById(updatedComplaint._id)
      .populate('user', 'fullName email city');

    res.status(200).json(populated);
  } catch (error) {
    console.error("Admin Update Error:", error);
    res.status(500).json({ message: 'Failed to update complaint' });
  }
};
exports.getOfficers = async (req, res) => {
  try {
    const adminUser = await User.findById(req.user._id);
    const adminCity = adminUser.city.toLowerCase().trim();

    // Find users who are officers AND in the same city
    const officers = await User.find({ 
      role: 'officer', 
      city: { $regex: new RegExp("^" + adminCity + "$", "i") } 
    });

    res.status(200).json(officers);
  } catch (error) {
    res.status(500).json({ message: "Error fetching officers" });
  }
};