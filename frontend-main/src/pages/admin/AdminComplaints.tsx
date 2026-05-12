import { useState, useEffect } from 'react';
import { 
  Clock, CheckCircle2, AlertCircle, Search, Filter, ChevronDown, 
  Eye, X, Sparkles, Loader2, UserCheck, MessageSquare, TrendingUp, Check 
} from 'lucide-react';

const statusConfig: any = {
  pending: { color: 'text-amber-700', bg: 'bg-amber-50', icon: Clock, label: 'Pending' },
  in_progress: { color: 'text-cyan-700', bg: 'bg-cyan-50', icon: AlertCircle, label: 'In Progress' },
  on_hold: { color: 'text-purple-700', bg: 'bg-purple-50', icon: Clock, label: 'On Hold' },
  resolved: { color: 'text-emerald-700', bg: 'bg-emerald-50', icon: CheckCircle2, label: 'Resolved' },
  rejected: { color: 'text-red-700', bg: 'bg-red-50', icon: X, label: 'Rejected' },
  cancelled: { color: 'text-slate-700', bg: 'bg-slate-50', icon: X, label: 'Cancelled' },
  default: { color: 'text-slate-500', bg: 'bg-slate-50', icon: AlertCircle, label: 'Status' }
};

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState<any[]>([]); // Initialized as array
  const [officers, setOfficers] = useState<any[]>([]);    // Initialized as array
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedComplaint, setSelectedComplaint] = useState<any | null>(null);
  const [editRemarks, setEditRemarks] = useState('');

  const token = localStorage.getItem('urbsight_token');

  const loadData = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const response = await fetch('http://127.0.0.1:5000/api/complaints', { 
        headers: { 'Authorization': `Bearer ${token}` } 
      });

      const data = await response.json();
      
      // CRITICAL: Ensure we only set state if data is an array
      if (response.ok && Array.isArray(data)) {
        setComplaints(data);
      } else {
        console.error("Received invalid data format:", data);
        setComplaints([]);
      }

      // Fetch officers
      const offRes = await fetch('http://127.0.0.1:5000/api/auth/officers', { 
        headers: { 'Authorization': `Bearer ${token}` } 
      });
      const oData = await offRes.json();
      if (offRes.ok && Array.isArray(oData)) {
        setOfficers(oData);
      } else {
        setOfficers([]);
      }

    } catch (err) {
      console.error("Fetch failed:", err);
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  const handleUpdate = async (id: string, updates: any) => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/complaints/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(updates)
      });
      const data = await response.json();
      if (response.ok) {
        setComplaints(prev => prev.map(c => c._id === id ? data : c));
        setSelectedComplaint(data);
        alert("System Updated Successfully");
      }
    } catch (err) {
      console.error("Update failed", err);
    }
  };

  const triggerAI = async () => {
    // 1. Safety check: Don't run if no complaint is open
    if (!selectedComplaint?._id) {
      alert("No complaint selected.");
      return;
    }

    try {
      const res = await fetch('http://127.0.0.1:5000/api/ai/auto-assign', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (data.success) {
        // 2. We use loadData here to refresh the background list
        await loadData(); 
        
        // 3. Close the modal after AI dispatch to prevent state sync issues
        setSelectedComplaint(null);
        alert(`AI Task Force: ${data.count} cases dispatched.`);
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error("AI Dispatch Error:", err);
      alert("AI logic error. Check backend terminal.");
    }
  };

  // Robust Filter Logic - Prevents crashing if complaints is not an array
  const filtered = Array.isArray(complaints) ? complaints.filter(c => {
    const matchesSearch = c.category?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === '' || c.status?.toLowerCase() === filterStatus.toLowerCase();
    return matchesSearch && matchesStatus;
  }) : [];

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen bg-slate-50/30">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">City Dashboard</h1>
          <p className="text-slate-500 font-medium mt-1">Live Feed: {filtered.length} Complaints Displayed</p>
        </div>
        
        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by category..." 
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all bg-white"
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select 
            className="px-4 py-2.5 border border-slate-200 rounded-2xl bg-white text-sm font-bold text-slate-600 outline-none"
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Status</option>
            {Object.keys(statusConfig).filter(k => k !== 'default').map(k => (
              <option key={k} value={k}>{statusConfig[k].label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-40">
          <Loader2 className="animate-spin text-emerald-500 w-10 h-10" />
          <p className="mt-4 text-slate-400 font-bold animate-pulse">Syncing with Central Server...</p>
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Issue</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Citizen</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Personnel</th>
                <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map(c => {
                const statusKey = (c.status || '').toLowerCase().replace(/\s+/g, '_');
                const config = statusConfig[statusKey] || statusConfig.default;
                const StatusIcon = config.icon;

                return (
                  <tr key={c._id} className="hover:bg-slate-50/80 transition-all group">
                    <td className="p-6">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800 text-lg">{c.category}</span>
                        <span className="text-xs text-slate-400 font-medium truncate w-48">{c.location}</span>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-700">{c.user?.fullName || 'Guest User'}</span>
                        <span className="text-[10px] text-slate-400 font-mono">UID-{c.user?._id?.slice(-4)}</span>
                      </div>
                    </td>
                    <td className="p-6">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black flex items-center gap-2 w-fit uppercase tracking-tighter ${config.bg} ${config.color}`}>
                        <StatusIcon className="w-3.5 h-3.5" /> {c.status || 'Unknown'}
                      </span>
                    </td>
                    <td className="p-6">
                      {c.assignedOfficer ? (
                        <div className="flex items-center gap-2 text-emerald-600">
                          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                          <span className="text-xs font-black uppercase tracking-tight">{c.assignedOfficer}</span>
                        </div>
                      ) : (
                        <span className="text-slate-300 text-[10px] font-bold uppercase tracking-widest">Waiting Assignment</span>
                      )}
                    </td>
                    <td className="p-6">
                      <button 
                        onClick={() => { setSelectedComplaint(c); setEditRemarks(c.adminRemarks || ''); }}
                        className="p-3 bg-slate-100 text-slate-400 rounded-2xl hover:bg-emerald-500 hover:text-white hover:rotate-12 transition-all duration-300"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {filtered.length === 0 && (
            <div className="p-32 text-center">
              <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="text-slate-200 w-10 h-10" />
              </div>
              <h3 className="text-slate-800 font-black text-xl">No Matching Records</h3>
              <p className="text-slate-400 text-sm mt-1">Try adjusting your filters or search terms.</p>
            </div>
          )}
        </div>
      )}

      {selectedComplaint && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-50 p-6" onClick={() => setSelectedComplaint(null)}>
          <div className="bg-white rounded-[3rem] w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.3em]">Command Action</span>
                <h2 className="text-3xl font-black text-slate-800 tracking-tighter">Case Review</h2>
              </div>
              <button onClick={() => setSelectedComplaint(null)} className="p-4 hover:bg-white rounded-3xl shadow-sm transition-all"><X className="text-slate-400" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Citizen Testimony</label>
                    <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                      <p className="text-slate-600 text-sm italic leading-relaxed font-medium">"{selectedComplaint.description}"</p>
                    </div>
                 </div>
                 {selectedComplaint.photo && (
                    <div className="space-y-4">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Field Evidence</label>
                       <img src={selectedComplaint.photo} className="w-full h-44 object-cover rounded-[2rem] shadow-xl border-4 border-white" alt="Evidence" />
                    </div>
                 )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <TrendingUp className="w-3 h-3" /> System Status
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.keys(statusConfig).filter(k => k !== 'default').map(key => (
                        <button 
                          key={key}
                          onClick={() => handleUpdate(selectedComplaint._id, { status: statusConfig[key].label })}
                          className={`py-3 rounded-2xl text-[10px] font-black uppercase tracking-tighter transition-all border ${
                            (selectedComplaint.status || '').toLowerCase().replace(/\s+/g, '_') === key
                            ? 'bg-slate-900 text-white border-slate-900 shadow-xl'
                            : 'bg-white text-slate-500 border-slate-100 hover:border-slate-300'
                          }`}
                        >
                          {statusConfig[key].label}
                        </button>
                      ))}
                    </div>
                 </div>

                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <UserCheck className="w-3 h-3" /> Dispatch Personnel
                    </label>
                    <select 
                      value={selectedComplaint.assignedOfficer || ""}
                      onChange={(e) => handleUpdate(selectedComplaint._id, { assignedOfficer: e.target.value })}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-black outline-none appearance-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
                    >
                      <option value="">Select Ground Officer...</option>
                      {officers.map(off => (
                        <option key={off._id} value={off.fullName}>{off.fullName} ({off.city})</option>
                      ))}
                    </select>
                    <button 
                      onClick={triggerAI}
                      className="w-full py-4 bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-emerald-100 flex items-center justify-center gap-2 transition-all"
                    >
                      <Sparkles className="w-3 h-3" /> Auto-Allocate via UrbSight AI
                    </button>
                 </div>
              </div>

              <div className="space-y-4 bg-amber-50/30 p-8 rounded-[2.5rem] border border-amber-100 shadow-inner">
                  <label className="text-[10px] font-black text-amber-600 uppercase tracking-widest flex items-center gap-2">
                    <MessageSquare className="w-3 h-3" /> Official Resolution Note
                  </label>
                  <textarea 
                    value={editRemarks}
                    onChange={(e) => setEditRemarks(e.target.value)}
                    className="w-full p-6 bg-white border border-amber-100 rounded-[2rem] text-sm h-32 outline-none focus:ring-8 focus:ring-amber-500/5 transition-all"
                    placeholder="Enter context for the citizen or internal logs..."
                  />
                  <button 
                    onClick={() => handleUpdate(selectedComplaint._id, { adminRemarks: editRemarks })}
                    className="w-full py-4 bg-amber-600 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-amber-700 shadow-xl shadow-amber-600/20 transition-all"
                  >
                    Commit Remarks to Ledger
                  </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );


  
}