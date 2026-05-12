const Complaint = require('../models/complaint'); // 👈 ADD THIS: Path to your model file
const User = require('../models/User');           // 👈 ADD THIS: Path to your user file
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.autoAssignComplaints = async (req, res) => {
  try {
    // 1. Improved Admin City Extraction
    const adminCity = (req.user?.city || req.user?.user_metadata?.city || "").trim();
    
    console.log(`🤖 AI DISPATCH START: Targeting City [${adminCity}]`);

    if (!adminCity) {
      return res.status(400).json({ 
        success: false, 
        message: "Admin city not found. Please update your profile." 
      });
    }

    const cityRegex = new RegExp(`^${adminCity}$`, 'i');
    const statusRegex = new RegExp(`^pending$`, 'i');

    // 2. Fetch Data
    // The "Complaint" and "User" variables are now defined via the requires above
    let [pendingComplaints, availableOfficers] = await Promise.all([
      Complaint.find({ status: statusRegex, city: cityRegex }),
      User.find({ role: 'officer', city: cityRegex }).select('fullName')
    ]);

    // DEBUG FALLBACK
    if (pendingComplaints.length === 0) {
        const totalPending = await Complaint.countDocuments({ status: statusRegex });
        console.log(`🔍 Diagnostic: Found ${totalPending} total pending complaints in DB, but 0 in ${adminCity}`);
    }

    console.log(`📊 Result: ${pendingComplaints.length} Complaints, ${availableOfficers.length} Officers.`);

    if (pendingComplaints.length === 0 || availableOfficers.length === 0) {
      return res.status(200).json({ 
        success: false, 
        message: `No Action Needed: Found ${pendingComplaints.length} pending cases and ${availableOfficers.length} officers in ${adminCity}.` 
      });
    }

    // 3. AI Brain (Gemini 1.5 Flash)
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });
    const prompt = `Assign these IDs to these names:
      Complaints: ${JSON.stringify(pendingComplaints.map(c => ({ id: c._id, category: c.category })))}
      Officers: ${JSON.stringify(availableOfficers.map(o => o.fullName))}
      Return ONLY a JSON array: [{"complaintId": "ID", "officerName": "Name"}]
      Constraint: workload must be balanced.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("AI output was not a JSON array.");
    
    const assignments = JSON.parse(jsonMatch[0]);

    // 4. Batch DB Updates
    const updatePromises = assignments.map(asn => 
      Complaint.findByIdAndUpdate(asn.complaintId, {
        assignedOfficer: asn.officerName,
        status: 'In Progress',
        adminRemarks: `AI-Allocated to ${asn.officerName}.`
      })
    );

    await Promise.all(updatePromises);
    res.status(200).json({ success: true, count: assignments.length });

  } catch (error) {
    console.error("❌ AI LOGIC ERROR:", error.message);
    res.status(500).json({ success: false, message: "AI logic error: " + error.message });
  }
};