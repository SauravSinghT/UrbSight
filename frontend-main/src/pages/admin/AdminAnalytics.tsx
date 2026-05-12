import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts';
import { TrendingUp, Clock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function AdminAnalytics() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('urbsight_token');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('http://127.0.0.1:5000/api/complaints', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        setComplaints(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Analytics fetch failed:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  // --- DYNAMIC CALCULATIONS ---

  // 1. KPI Logic
  const totalResolved = complaints.filter(c => c.status === 'Resolved').length;
  const resolutionRate = complaints.length > 0 ? Math.round((totalResolved / complaints.length) * 100) : 0;
  const overdueTasks = complaints.filter(c => c.status === 'Pending' || c.status === 'In Progress').length; // Simplify: items not resolved

  const kpis = [
    { label: 'Total Complaints', value: complaints.length, icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Resolution Rate', value: `${resolutionRate}%`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Total Resolved', value: totalResolved, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Active Issues', value: overdueTasks, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
  ];

  // 2. Category Comparison Logic (Filed vs Resolved)
  const categories = [...new Set(complaints.map(c => c.category))];
  const categoryData = categories.map(cat => ({
    subject: cat,
    filed: complaints.filter(c => c.category === cat).length,
    resolved: complaints.filter(c => c.category === cat && c.status === 'Resolved').length
  }));

  // 3. Officer Performance Logic
  const officers = [...new Set(complaints.map(c => c.assignedOfficer).filter(Boolean))];
  const officerPerformance = officers.map(off => ({
    name: off.split(' ')[0], // Use first name for chart space
    resolved: complaints.filter(c => c.assignedOfficer === off && c.status === 'Resolved').length,
    pending: complaints.filter(c => c.assignedOfficer === off && c.status !== 'Resolved').length
  })).slice(0, 6); // Limit to top 6 for UI clarity

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-40">
      <Loader2 className="animate-spin text-emerald-500 w-10 h-10" />
      <p className="mt-4 text-slate-400 font-bold uppercase text-xs tracking-widest">Crunching City Data...</p>
    </div>
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <h1 className="text-3xl font-black text-slate-900 mb-1 tracking-tight">Live Analytics</h1>
      <p className="text-slate-500 text-sm mb-8 font-medium">Real-time performance metrics for your district</p>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {kpis.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-4 mb-3">
              <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center`}>
                <Icon className={`w-6 h-6 ${color}`} />
              </div>
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{label}</span>
            </div>
            <p className="text-3xl font-black text-slate-900">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Radar Chart: Category Breakdown */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
          <h3 className="text-lg font-black text-slate-800 mb-6 tracking-tight">Category Efficiency</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={categoryData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fontWeight: 'bold' }} />
              <PolarRadiusAxis tick={{ fontSize: 10 }} />
              <Radar name="Filed" dataKey="filed" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} strokeWidth={3} />
              <Radar name="Resolved" dataKey="resolved" stroke="#10b981" fill="#10b981" fillOpacity={0.2} strokeWidth={3} />
              <Tooltip />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart: Officer Performance */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
          <h3 className="text-lg font-black text-slate-800 mb-6 tracking-tight">Personnel Resolution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={officerPerformance} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 'bold' }} axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
              <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
              <Legend iconType="circle" />
              <Bar dataKey="resolved" fill="#10b981" radius={[6, 6, 0, 0]} name="Resolved" />
              <Bar dataKey="pending" fill="#cbd5e1" radius={[6, 6, 0, 0]} name="Pending" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}