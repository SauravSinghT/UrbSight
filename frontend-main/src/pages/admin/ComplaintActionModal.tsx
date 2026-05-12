// Inside AdminComplaints.tsx or as a separate component
export default function ComplaintActionModal({ complaint, officers, onClose, onUpdate }) {
  const [status, setStatus] = useState(complaint.status);
  const [officer, setOfficer] = useState(complaint.assignedOfficer || '');
  const [remarks, setRemarks] = useState(complaint.adminRemarks || '');

  const handleSave = () => {
    onUpdate(complaint._id, {
      status,
      assignedOfficer: officer,
      adminRemarks: remarks
    });
  };

  const triggerAI = () => {
    // Basic AI Logic: Auto-select officer based on category match
    const suggestion = officers.find(o => o.specialization === complaint.category);
    if (suggestion) {
      setOfficer(suggestion.fullName);
      alert(`AI Suggestion: ${suggestion.fullName} is a specialist in ${complaint.category}`);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="font-bold text-slate-800">Manage Complaint</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">✕</button>
        </div>

        <div className="p-6 space-y-5">
          {/* Status Switcher */}
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Change Status</label>
            <div className="grid grid-cols-2 gap-2">
              {['In Progress', 'Resolved', 'Rejected', 'Pending'].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`py-2 rounded-lg text-sm font-medium transition-all ${
                    status === s ? 'bg-emerald-500 text-white shadow-lg' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Officer Allocation */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Assign Officer</label>
              <button onClick={triggerAI} className="text-[10px] bg-purple-100 text-purple-600 px-2 py-1 rounded font-bold hover:bg-purple-200">
                ✨ ASK AI
              </button>
            </div>
            <select 
              value={officer} 
              onChange={(e) => setOfficer(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm"
            >
              <option value="">Select an Officer</option>
              {officers.map(off => (
                <option key={off._id} value={off.fullName}>{off.fullName} ({off.city})</option>
              ))}
            </select>
          </div>

          {/* Admin Remarks */}
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Admin Remarks</label>
            <textarea 
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Add notes for the citizen or internal record..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm h-24 focus:ring-2 focus:ring-emerald-500/20 outline-none"
            />
          </div>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">
            Cancel
          </button>
          <button onClick={handleSave} className="flex-1 py-2.5 text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-600 rounded-xl shadow-lg transition-all">
            Apply Changes
          </button>
        </div>
      </div>
    </div>
  );
}