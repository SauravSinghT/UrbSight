import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../lib/auth';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';
import { FileText, Users, CheckCircle2, Clock, MapPin, Shield, Loader2, Sparkles } from 'lucide-react';
// Helper function for status colors
const getStatusColor = (status: string) => {
  const s = status.toLowerCase();
  if (s.includes('pending')) return '#f59e0b'; // Amber
  if (s.includes('progress') || s.includes('initiated')) return '#06b6d4'; // Cyan
  if (s.includes('resolved')) return '#10b981'; // Emerald
  if (s.includes('reject') || s.includes('unsolved')) return '#ef4444'; // Red
  return '#94a3b8'; // Slate default
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const city = user?.user_metadata?.city || 'City';
  const district = user?.user_metadata?.district || 'District';
  const token = localStorage.getItem('urbsight_token'); // Get token for AI fetch

  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAiProcessing, setIsAiProcessing] = useState(false);

  // Fetch real complaints
  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/complaints', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to fetch data');
        const data = await response.json();
        setComplaints(data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchComplaints();
  }, [token]);

  // AI ALLOCATION HANDLER
  const handleAIAllocation = async () => {
  setIsAiProcessing(true);
  try {
    const res = await fetch('http://127.0.0.1:5000/api/ai/auto-assign', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    
    if (data.success) {
      // 1. Alert the success
      alert(`AI optimized ${data.count} assignments!`);
      
      // 2. SILENT RE-FETCH (Updates the charts/KPIs without reload)
      const response = await fetch('http://127.0.0.1:5000/api/complaints', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const updatedData = await response.json();
      setComplaints(updatedData);
      
    } else {
      alert(data.message || "All complaints are already assigned.");
    }
  } catch (err) {
    alert("AI Dispatcher connection failed.");
  } finally {
    setIsAiProcessing(false);
  }
};

  // ==========================================
  // DATA CRUNCHING
  // ==========================================

  const totalComplaints = complaints.length;
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;
  const pendingCount = complaints.filter(c => c.status === 'Pending').length;
  const resolutionRate = totalComplaints === 0 ? 0 : Math.round((resolvedCount / totalComplaints) * 100);

  const statusData = useMemo(() => {
    const counts: Record<string, number> = {};
    complaints.forEach(c => {
      counts[c.status] = (counts[c.status] || 0) + 1;
    });
    return Object.keys(counts).map(key => ({
      name: key,
      value: counts[key],
      color: getStatusColor(key)
    }));
  }, [complaints]);

  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    complaints.forEach(c => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    return Object.keys(counts)
      .map(key => ({ name: key, count: counts[key] }))
      .sort((a, b) => b.count - a.count);
  }, [complaints]);

  const trendData = useMemo(() => {
    const monthMap: Record<string, { month: string; filed: number; resolved: number }> = {};
    for (let i = 4; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const mName = d.toLocaleString('default', { month: 'short' });
      monthMap[mName] = { month: mName, filed: 0, resolved: 0 };
    }
    complaints.forEach(c => {
      const mName = new Date(c.createdAt).toLocaleString('default', { month: 'short' });
      if (monthMap[mName]) {
        monthMap[mName].filed += 1;
        if (c.status === 'Resolved') monthMap[mName].resolved += 1;
      }
    });
    return Object.values(monthMap);
  }, [complaints]);

  const stats = [
    { label: 'Total Complaints', value: totalComplaints, icon: FileText, color: 'from-slate-500 to-slate-600', change: 'Total filed all-time' },
    { label: 'Resolution Rate', value: `${resolutionRate}%`, icon: Users, color: 'from-blue-500 to-blue-600', change: 'City efficiency' },
    { label: 'Resolved', value: resolvedCount, icon: CheckCircle2, color: 'from-emerald-500 to-emerald-600', change: 'Fixed issues' },
    { label: 'Pending', value: pendingCount, icon: Clock, color: 'from-amber-500 to-amber-600', change: 'Needs verification' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield className="w-5 h-5 text-emerald-600" />
            <span className="text-sm font-medium text-emerald-600 uppercase tracking-wider font-bold">Admin Command Center</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">City Dashboard</h1>
          <div className="flex items-center gap-2 mt-1 text-slate-500 font-medium">
            <MapPin className="w-4 h-4" />
            <span>{city}, {district}</span>
          </div>
        </div>

        {/* AI AUTO-DISPATCH BUTTON */}
        <button 
          onClick={handleAIAllocation}
          disabled={isAiProcessing}
          className={`flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl transition-all hover:scale-105 active:scale-95 ${isAiProcessing ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-purple-500/30'}`}
        >
          {isAiProcessing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {isAiProcessing ? 'AI Processing...' : 'Run AI Auto-Dispatch'}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map(({ label, value, icon: Icon, color, change }) => (
          <div key={label} className="bg-white rounded-[2rem] border border-slate-200 p-6 hover:shadow-2xl transition-all duration-300 group">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{label}</span>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-4xl font-black text-slate-900">{value}</p>
            <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase">{change}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Pie Chart */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
          <h3 className="text-lg font-black text-slate-800 mb-6 uppercase tracking-widest">Case Status Distribution</h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={8} dataKey="value">
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-slate-400 text-sm font-bold uppercase">No data found</div>
          )}
          <div className="flex flex-wrap justify-center gap-6 mt-6">
            {statusData.map((s) => (
              <div key={s.name} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-tighter">
                <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: s.color }} />
                <span className="text-slate-500">{s.name}: {s.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
          <h3 className="text-lg font-black text-slate-800 mb-6 uppercase tracking-widest">Category Volume</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 'bold' }} stroke="#94a3b8" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: '#f8fafc'}} />
                <Bar dataKey="count" fill="#10b981" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
             <div className="h-[300px] flex items-center justify-center text-slate-400 text-sm font-bold uppercase tracking-widest">Awaiting Records...</div>
          )}
        </div>
      </div>

      {/* Monthly Trend Area Chart */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
        <h3 className="text-lg font-black text-slate-800 mb-6 uppercase tracking-widest">Resolution Trend</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={trendData}>
            <defs>
              <linearGradient id="colorFiled" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey="month" tick={{ fontSize: 10, fontWeight: 'bold' }} stroke="#94a3b8" axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" axisLine={false} tickLine={false} />
            <Tooltip />
            <Area type="monotone" dataKey="filed" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorFiled)" name="Filed" />
            <Area type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorResolved)" name="Resolved" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}