import { useState, useEffect } from 'react';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Search,
  Filter,
  ChevronDown,
  User,
  Calendar,
  MapPin,
  X,
  Loader2
} from 'lucide-react';

const statusConfig: Record<string, { color: string; bg: string; border: string; icon: any; label: string }> = {
  pending: { color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', icon: Clock, label: 'Pending Verification' },
  in_progress: { color: 'text-cyan-700', bg: 'bg-cyan-50', border: 'border-cyan-200', icon: AlertCircle, label: 'In Progress' },
  resolved: { color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', icon: CheckCircle2, label: 'Resolved' },
  rejected: { color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', icon: X, label: 'Rejected / Unsolved' },
};

export default function TrackComplaints() {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  // Real State for Data Fetching
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch real complaints from the backend
  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const token = localStorage.getItem('urbsight_token');
        const response = await fetch('http://localhost:5000/api/complaints/my-complaints', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) throw new Error('Failed to fetch data');
        
        const data = await response.json();
        setComplaints(data);
      } catch (error) {
        console.error('Error fetching complaints:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, []);

  // Filter the REAL data based on search and status
  const filtered = complaints.filter((c) => {
    // Map backend status to our filter values
    const backendStatus = c.status.toLowerCase().replace(' ', '_');
    
    // Search by category, description, or the short ID
    const searchString = search.toLowerCase();
    const shortId = c._id.slice(-6).toLowerCase();
    
    const matchesSearch = 
      c.category.toLowerCase().includes(searchString) || 
      c.description.toLowerCase().includes(searchString) || 
      shortId.includes(searchString);
      
    const matchesStatus = !filterStatus || backendStatus === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Track Complaints</h1>
      <p className="text-slate-500 mb-6">Monitor the status of all your filed complaints</p>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500"
            placeholder="Search by category, description, or ID..."
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="pl-9 pr-8 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 appearance-none cursor-pointer"
          >
            <option value="">All Status</option>
            <option value="pending">Pending Verification</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((complaint) => {
            // Map the backend status to frontend style config
            const backendStatus = complaint.status.toLowerCase().replace(' ', '_');
            const sc = statusConfig[backendStatus] || statusConfig.pending;
            const StatusIcon = sc.icon;
            const isExpanded = expandedId === complaint._id;
            
            // Format the dates
            const formattedDate = new Date(complaint.createdAt).toLocaleDateString('en-GB', {
              day: 'numeric', month: 'short', year: 'numeric'
            });

            return (
              <div
                key={complaint._id}
                className={`bg-white rounded-xl border ${isExpanded ? 'border-emerald-200 shadow-md' : 'border-slate-200'} overflow-hidden transition-all duration-200`}
              >
                <div
                  className="p-5 cursor-pointer hover:bg-slate-50 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : complaint._id)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-xs font-mono text-slate-400">
                          CMP-{complaint._id.slice(-6).toUpperCase()}
                        </span>
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${sc.color} ${sc.bg}`}>
                          <StatusIcon className="w-3 h-3" />
                          {complaint.status}
                        </span>
                      </div>
                      
                      {/* Using Category as Title and Description as a preview */}
                      <h3 className="text-sm font-semibold text-slate-900">{complaint.category} Issue</h3>
                      <p className="text-sm text-slate-600 mt-1 truncate">{complaint.description}</p>
                      
                      <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formattedDate}</span>
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{complaint.location}</span>
                      </div>
                    </div>
                    <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </div>
                </div>

                
{isExpanded && (
  <div className="px-5 pb-5 border-t border-slate-100 pt-4 animate-fade-in">
    <p className="text-sm text-slate-600 mb-4 leading-relaxed">{complaint.description}</p>
    
    {complaint.photo && (
      <div className="mb-4">
         <img src={complaint.photo} alt="Evidence" className="w-full max-w-sm rounded-xl border-2 border-slate-100 shadow-sm" />
      </div>
    )}

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
        <p className="text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-widest">Category</p>
        <p className="text-sm font-semibold text-slate-900">{complaint.category}</p>
      </div>
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
        <p className="text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-widest">Ground Duty Personnel</p>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-slate-200">
            <User className="w-4 h-4 text-slate-400" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">
              {complaint.assignedOfficer || 'Awaiting Allocation'}
            </p>
            <p className="text-[10px] text-slate-500 font-medium">
              {complaint.assignedOfficer ? 'Field task initiated' : 'Pending verification'}
            </p>
          </div>
        </div>
      </div>
    </div>

    {/* Live Remark Feed */}
    {complaint.adminRemarks && (
      <div className="mt-4 p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
          <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest">Official Update</p>
        </div>
        <p className="text-xs text-emerald-800 font-medium leading-relaxed">{complaint.adminRemarks}</p>
      </div>
    )}
  </div>
)}
              </div>
            );
          })}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No complaints found matching your search.</p>
        </div>
      )}
    </div>
  );
}