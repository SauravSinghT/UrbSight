import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import AppLayout from './components/layout/AppLayout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import UserDashboard from './pages/user/UserDashboard';
import FileComplaint from './pages/user/FileComplaint';
import TrackComplaints from './pages/user/TrackComplaints';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminComplaints from './pages/admin/AdminComplaints';
import AdminOfficers from './pages/admin/AdminOfficers';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import EmployeeRegister from './pages/auth/EmployeeRegister';

// Our smart redirector!
const RoleBasedRedirect = () => {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/login" replace />;
  
  // ADD THIS LINE:
  console.log("THE USER OBJECT IS:", user); 
  
  const role = user.role || user.user_metadata?.role || 'user';
  
  // ADD THIS LINE:
  console.log("THE DETECTED ROLE IS:", role);

  if (role === 'admin') return <Navigate to="/admin" replace />;
  if (role === 'officer') return <Navigate to="/admin/officers" replace />;
  
  return <Navigate to="/dashboard" replace />;
};

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (user) {
    // BUG FIXED: Now, if a logged-in user hits the login page, 
    // it asks the smart redirector where to send them based on their role!
    return <RoleBasedRedirect />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

          <Route path="/" element={<ProtectedRoute><AppLayout role="user" /></ProtectedRoute>}>
            <Route path="dashboard" element={<UserDashboard />} />
            <Route path="complaints" element={<TrackComplaints />} />
            <Route path="complaints/new" element={<FileComplaint />} />
          </Route>
          
          <Route path="/admin-setup" element={<EmployeeRegister />} />
          
          <Route path="/admin" element={<ProtectedRoute><AppLayout role="admin" /></ProtectedRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="complaints" element={<AdminComplaints />} />
            <Route path="officers" element={<AdminOfficers />} />
            <Route path="analytics" element={<AdminAnalytics />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}