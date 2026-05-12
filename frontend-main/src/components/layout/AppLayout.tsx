import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

interface AppLayoutProps {
  role: 'user' | 'admin';
}

export default function AppLayout({ role }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar role={role} />
      <main className="ml-64 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
