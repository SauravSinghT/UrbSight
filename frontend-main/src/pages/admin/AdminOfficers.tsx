import { useState, useEffect } from 'react';
import {
  User as UserIcon, Phone, Mail, PlusCircle, Search, ChevronDown, 
  Filter, Briefcase, AlertCircle, Loader2, CheckCircle, Clock, BarChart3
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const statusColors: Record<string, { text: string; bg: string; dot: string }> = {
  available: { text: 'text-emerald-700', bg: 'bg-emerald-50', dot: 'bg-emerald-500' },
  busy: { text: 'text-amber-700', bg: 'bg-amber-50', dot: 'bg-amber-500' },
  overloaded: { text: 'text-red-700', bg: 'bg-red-50', dot: 'bg-red-500' },
};

export default function AdminOfficers() {
  const [search, setSearch] = useState('');
  const [officers, setOfficers] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const token = localStorage.getItem('urbsight_token');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = { 'Authorization': `Bearer ${token}` };

        // Fetch using 127.0.0.1 for better stability
        const [officersRes, complaintsRes] = await Promise.all([
          fetch('http://127.0.0.1:5000/api/auth/officers', { headers }),
          fetch('http://127.0.0.1:5000/api/complaints', { headers })
        ]);

        if (!officersRes.ok || !complaintsRes.ok) throw new Error('Data Sync Failed');

        setOfficers(await officersRes.json());
        setComplaints(await complaintsRes.json());
      } catch (error) {
        console.error('Error fetching officer metrics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  // Enriching Officer Data with Deep Metrics
  // Filter and enrich officer data
  const filteredOfficers = (officers || []).filter((o) => {
    const name = o.fullName?.toLowerCase() || '';
    const email = o.email?.toLowerCase() || '';
    const searchTerm = search.toLowerCase();
    return name.includes(searchTerm) || email.includes(searchTerm);
  }).map(officer => {
    
    // Safety check: ensure complaints is an array before filtering
    const allComplaints = Array.isArray(complaints) ? complaints : [];

    // IMPORTANT: Match by fullName (Ensure your DB uses the same spelling!)
    const officerTasks = allComplaints.filter(c => c.assignedOfficer === officer.fullName);
    
    const unsolvedCount = officerTasks.filter(c => 
      ['Pending', 'In Progress', 'On Hold'].includes(c.status)
    ).length;

    const solvedCount = officerTasks.filter(c => 
      ['Resolved', 'Closed'].includes(c.status)
    ).length;

    let status = 'available';
    if (unsolvedCount >= 10) status = 'overloaded';
    else if (unsolvedCount >= 5) status = 'busy';

    return { 
      ...officer, 
      unsolvedCount, 
      solvedCount, 
      totalAssigned: officerTasks.length, 
      maxTasks: 15, 
      status 
    };
  });
  const refreshAllData = async () => {
  setLoading(true);
  try {
    const headers = { 'Authorization': `Bearer ${token}` };
    const [offRes, compRes] = await Promise.all([
      fetch('http://127.0.0.1:5000/api/auth/officers', { headers }),
      fetch('http://127.0.0.1:5000/api/complaints', { headers })
    ]);
    
    if (offRes.ok && compRes.ok) {
      setOfficers(await offRes.json());
      setComplaints(await compRes.json());
    }
  } finally {
    setLoading(false);
  }
};

  // Debugging Line: Check your console (F12) to see if data exists
  console.log("Officers in State:", officers.length);

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen bg-slate-50/30">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Field Force Command</h1>
          <p className="text-slate-500 font-medium mt-1">Monitor deployment and resolution efficiency</p>
        </div>
        <button 
          onClick={() => navigate('/employee-register-secret-portal')}
          className="flex items-center gap-2 px-5 py-3 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
        >
          <PlusCircle className="w-4 h-4" />
          Register New Officer
        </button>
      </div>

      <div className="relative mb-8 max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3.5 border border-slate-200 rounded-[1.5rem] bg-white text-sm outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
          placeholder="Search personnel by name or email..."
        />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
          <p className="text-slate-400 font-bold mt-4 uppercase tracking-widest text-[10px]">Assembling Force Data...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOfficers.map((officer) => {
            const pct = (officer.unsolvedCount / officer.maxTasks) * 100;
            const sc = statusColors[officer.status];
            const barColor = pct >= 80 ? 'bg-red-500' : pct >= 50 ? 'bg-amber-500' : 'bg-emerald-500';

            return (
              <div key={officer._id} className="bg-white rounded-[2.5rem] border border-slate-200 p-6 hover:shadow-2xl hover:shadow-slate-200/50 transition-all group">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center group-hover:bg-emerald-500 transition-colors">
                      <UserIcon className="w-6 h-6 text-slate-500 group-hover:text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900 leading-tight">{officer.fullName}</h3>
                      <p className="text-xs font-bold text-emerald-600 uppercase tracking-tight">{officer.city} Division</p>
                    </div>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${sc.text} ${sc.bg}`}>
                    <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${sc.dot}`} />
                    {officer.status}
                  </span>
                </div>

                {/* Metrics Dashboard */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="w-3 h-3 text-amber-500" />
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Unsolved</span>
                    </div>
                    <p className="text-xl font-black text-slate-800">{officer.unsolvedCount}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle className="w-3 h-3 text-emerald-500" />
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Solved</span>
                    </div>
                    <p className="text-xl font-black text-slate-800">{officer.solvedCount}</p>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                   <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
                      <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center"><Mail className="w-4 h-4" /></div>
                      {officer.email}
                   </div>
                </div>

                <div className="pt-4 border-t border-slate-50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase flex items-center gap-2">
                      <BarChart3 className="w-3 h-3" /> Workload Capacity
                    </span>
                    <span className="text-xs font-black text-slate-700">{Math.round(pct)}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5">
                    <div 
                      className={`h-full rounded-full ${barColor} transition-all duration-1000`} 
                      style={{ width: `${Math.min(pct, 100)}%` }} 
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && filteredOfficers.length === 0 && (
        <div className="text-center py-24">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
             <AlertCircle className="w-10 h-10 text-slate-300" />
          </div>
          <p className="text-slate-500 font-bold">No force deployment found in this sector.</p>
        </div>
      )}
    </div>
  );
}