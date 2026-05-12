import { useState, useEffect } from 'react';
import { useAuth } from '../../lib/auth';
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  PlusCircle,
  ArrowRight,
  MapPin,
  ChevronDown,
  Droplets,
  Zap,
  Route,
  Trash2,
  Bell,
  Calendar,
  User,
  Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';

const statusConfig: Record<string, { color: string; bg: string; border: string; icon: any; label: string }> = {
  pending: { color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', icon: Clock, label: 'Pending' },
  in_progress: { color: 'text-cyan-700', bg: 'bg-cyan-50', border: 'border-cyan-200', icon: AlertCircle, label: 'In Progress' },
  resolved: { color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', icon: CheckCircle2, label: 'Resolved' },
  rejected: { color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', icon: AlertCircle, label: 'Rejected' },
};

const categoryIcons: Record<string, any> = {
  water: Droplets,
  streetlight: Zap,
  garbage: Trash2,
  road: Route,
  electricity: Zap,
};

const notifications = [
  { id: 1, text: 'Welcome to your real UrbSight Dashboard!', time: 'Just now', read: false },
];

export default function UserDashboard() {
  const { user } = useAuth();
  const name = user?.user_metadata?.full_name || 'User';
  const district = user?.user_metadata?.district || '';
  const city = user?.user_metadata?.city || '';
  
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Real State for Complaints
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
  const handleDelete = async (id: string) => {
    // Show a confirmation popup first
    if (!window.confirm('Are you sure you want to delete this complaint? This cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('urbsight_token');
      const response = await fetch(`http://localhost:5000/api/complaints/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Failed to delete complaint');

      // Instantly remove it from the UI without reloading the page
      setComplaints(complaints.filter(c => c._id !== id));
      
      // If the deleted item was expanded, close it
      if (expandedId === id) setExpandedId(null);
      
    } catch (error) {
      console.error('Error deleting complaint:', error);
      alert('Could not delete the complaint. Please try again.');
    }
  };

  // Calculate REAL stats dynamically from fetched complaints
  const totalFiled = complaints.length;
  const inProgress = complaints.filter(c => c.status === 'In Progress').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;
  const pending = complaints.filter(c => c.status === 'Pending').length;
  const unreadCount = notifications.filter(n => !n.read).length;

  const stats = [
    { label: 'Total Filed', value: totalFiled, icon: FileText, color: 'from-slate-500 to-slate-600', bg: 'bg-slate-50' },
    { label: 'In Progress', value: inProgress, icon: TrendingUp, color: 'from-cyan-500 to-cyan-600', bg: 'bg-cyan-50' },
    { label: 'Resolved', value: resolved, icon: CheckCircle2, color: 'from-emerald-500 to-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Pending', value: pending, icon: Clock, color: 'from-amber-500 to-amber-600', bg: 'bg-amber-50' },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back, {name}</h1>
          <div className="flex items-center gap-2 mt-1 text-slate-500">
            <MapPin className="w-4 h-4" />
            <span>{city}, {district}</span>
          </div>
        </div>
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
          >
            <Bell className="w-5 h-5 text-slate-600" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
          {showNotifications && (
            <div className="absolute right-0 top-12 w-80 bg-white border border-slate-200 rounded-xl shadow-lg z-10 overflow-hidden animate-fade-in">
              <div className="p-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">Notifications</span>
                <span className="text-xs text-emerald-600 font-medium cursor-pointer hover:text-emerald-700">Mark all read</span>
              </div>
              {notifications.map(n => (
                <div key={n.id} className={`p-3 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer ${!n.read ? 'bg-emerald-50/30' : ''}`}>
                  <p className="text-xs text-slate-700">{n.text}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-slate-500">{label}</span>
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold text-slate-900">{value}</p>
            <div className="mt-2 w-full bg-slate-100 rounded-full h-1">
              <div
                className={`h-1 rounded-full bg-gradient-to-r ${color}`}
                style={{ width: `${totalFiled > 0 ? Math.round((value / totalFiled) * 100) : 0}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Link
          to="/complaints/new"
          className="flex items-center gap-4 p-4 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-all duration-300 hover:-translate-y-0.5 shadow-md shadow-emerald-500/20"
        >
          <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
            <PlusCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold text-sm">File New Complaint</p>
            <p className="text-xs text-emerald-100">Report a civic issue</p>
          </div>
        </Link>
        <Link
          to="/complaints"
          className="flex items-center gap-4 p-4 bg-white border border-slate-200 rounded-xl hover:border-emerald-200 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5"
        >
          <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="font-semibold text-sm text-slate-900">Track Complaints</p>
            <p className="text-xs text-slate-500">View all status updates</p>
          </div>
        </Link>
        <div className="flex items-center gap-4 p-4 bg-white border border-slate-200 rounded-xl">
          <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
            <Calendar className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="font-semibold text-sm text-slate-900">Next Expected</p>
            <p className="text-xs text-slate-500">Coming Soon</p>
          </div>
        </div>
      </div>

      {/* Recent Complaints */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-semibold text-slate-900">Recent Complaints</h2>
        <Link
          to="/complaints"
          className="flex items-center gap-1.5 text-sm font-medium text-emerald-600 hover:text-emerald-700"
        >
          View all
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center p-8">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
          You haven't filed any complaints yet.
        </div>
      ) : (
        <div className="space-y-3">
          {complaints.map((c) => {
            // Map the backend status to frontend style config
            const backendStatus = c.status.toLowerCase().replace(' ', '_');
            const sc = statusConfig[backendStatus] || statusConfig.pending;
            const StatusIcon = sc.icon;
            const CatIcon = categoryIcons[c.category.toLowerCase()] || AlertCircle;
            const isExpanded = expandedId === c._id;
            
            // Format the MongoDB date string nicely
            const formattedDate = new Date(c.createdAt).toLocaleDateString('en-GB', {
              day: 'numeric', month: 'short', year: 'numeric'
            });

            return (
              <div
                key={c._id}
                className={`bg-white rounded-xl border overflow-hidden transition-all duration-200 ${isExpanded ? 'border-emerald-200 shadow-md' : 'border-slate-200 hover:border-slate-300'}`}
              >
                <div
                  className="p-4 cursor-pointer hover:bg-slate-50/50 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : c._id)}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg ${sc.bg} flex items-center justify-center flex-shrink-0`}>
                      <CatIcon className={`w-5 h-5 ${sc.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[10px] font-mono text-slate-400">ID: {c._id.slice(-6).toUpperCase()}</span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${sc.color} ${sc.bg}`}>
                          <StatusIcon className="w-2.5 h-2.5" />
                          {c.status}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-900 truncate">{c.description}</p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-xs text-slate-400 hidden sm:block">{formattedDate}</span>
                      <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </div>
                  </div>
                </div>

                
{isExpanded && (
  <div className="px-4 pb-4 border-t border-slate-100 pt-3 animate-fade-in">
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
      <div className="p-3 bg-slate-50 rounded-lg">
        <p className="text-[10px] font-medium text-slate-500 mb-0.5 uppercase">Location</p>
        <div className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-slate-400" />
          <p className="text-xs font-medium text-slate-900">{c.location}</p>
        </div>
      </div>
      <div className="p-3 bg-slate-50 rounded-lg">
        <p className="text-[10px] font-medium text-slate-500 mb-0.5 uppercase">Ground Duty Officer</p>
        <div className="flex items-center gap-1.5">
          <User className="w-3.5 h-3.5 text-slate-400" />
          <p className="text-xs font-medium text-slate-900">
            {c.assignedOfficer || (c.status === 'Resolved' ? 'System Processed' : 'Not assigned yet')}
          </p>
        </div>
      </div>
    </div>

    {/* Admin Remarks Section */}
    {c.adminRemarks && (
      <div className="mb-4 p-3 bg-amber-50 border border-amber-100 rounded-lg">
        <p className="text-[10px] font-bold text-amber-700 mb-1 uppercase tracking-wider">Official Note</p>
        <p className="text-xs text-amber-800 leading-relaxed">{c.adminRemarks}</p>
      </div>
    )}
    
    <div className="flex justify-end pt-2 border-t border-slate-100">
      <button 
        onClick={(e) => {
          e.stopPropagation();
          handleDelete(c._id);
        }}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
      >
        <Trash2 className="w-3.5 h-3.5" />
        Delete Complaint
      </button>
    </div>
  </div>
)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}