import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import {
  MapPin,
  Menu,
  X,
  LogIn,
  UserPlus,
  LayoutDashboard,
  LogOut,
} from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const navBg = scrolled
    ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-200'
    : isHome
    ? 'bg-transparent'
    : 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-200';

  return (
    <>
      <div className="scroll-progress" style={{ width: `${scrollProgress}%` }} />
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${navBg}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-lg bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 group-hover:scale-110 transition-all duration-300">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <span className={`text-xl font-bold tracking-tight transition-colors duration-300 ${scrolled || !isHome ? 'text-slate-900' : 'text-white'}`}>
                UrbSight
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              <NavLink href="/#features" scrolled={scrolled} isHome={isHome}>Features</NavLink>
              <NavLink href="/#how-it-works" scrolled={scrolled} isHome={isHome}>How It Works</NavLink>
              <NavLink href="/#stats" scrolled={scrolled} isHome={isHome}>Impact</NavLink>
              <NavLink href="/#contact" scrolled={scrolled} isHome={isHome}>Contact</NavLink>
            </div>

            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-all duration-200"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-all duration-200"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                      scrolled || !isHome ? 'text-slate-600 hover:text-slate-800 hover:bg-slate-100' : 'text-white/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <LogIn className="w-4 h-4" />
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="magnetic-btn flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-500 rounded-lg hover:bg-emerald-600 transition-all duration-200 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:-translate-y-0.5"
                  >
                    <UserPlus className="w-4 h-4" />
                    Get Started
                  </Link>
                </>
              )}
            </div>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              {isOpen ? (
                <X className={`w-5 h-5 ${scrolled || !isHome ? 'text-slate-900' : 'text-white'}`} />
              ) : (
                <Menu className={`w-5 h-5 ${scrolled || !isHome ? 'text-slate-900' : 'text-white'}`} />
              )}
            </button>
          </div>
        </div>

        <div className={`md:hidden overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="bg-white border-t border-slate-200 shadow-lg px-4 py-4 space-y-2">
            <MobileNavLink href="/#features" onClick={() => setIsOpen(false)}>Features</MobileNavLink>
            <MobileNavLink href="/#how-it-works" onClick={() => setIsOpen(false)}>How It Works</MobileNavLink>
            <MobileNavLink href="/#stats" onClick={() => setIsOpen(false)}>Impact</MobileNavLink>
            <MobileNavLink href="/#contact" onClick={() => setIsOpen(false)}>Contact</MobileNavLink>
            <div className="pt-3 border-t border-slate-100 space-y-2">
              {user ? (
                <>
                  <Link to="/dashboard" onClick={() => setIsOpen(false)} className="flex items-center gap-2 w-full px-4 py-2.5 text-sm font-medium text-emerald-600 rounded-lg hover:bg-emerald-50">
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </Link>
                  <button onClick={handleSignOut} className="flex items-center gap-2 w-full px-4 py-2.5 text-sm font-medium text-slate-600 rounded-lg hover:bg-slate-50">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setIsOpen(false)} className="flex items-center gap-2 w-full px-4 py-2.5 text-sm font-medium text-slate-700 rounded-lg hover:bg-slate-50">
                    <LogIn className="w-4 h-4" /> Sign In
                  </Link>
                  <Link to="/register" onClick={() => setIsOpen(false)} className="flex items-center gap-2 justify-center w-full px-4 py-2.5 text-sm font-semibold text-white bg-emerald-500 rounded-lg hover:bg-emerald-600">
                    <UserPlus className="w-4 h-4" /> Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}

function NavLink({ href, children, scrolled, isHome }: { href: string; children: React.ReactNode; scrolled: boolean; isHome: boolean }) {
  return (
    <a
      href={href}
      className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
        scrolled || !isHome ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100' : 'text-white/80 hover:text-white hover:bg-white/10'
      }`}
    >
      {children}
    </a>
  );
}

function MobileNavLink({ href, children, onClick }: { href: string; children: React.ReactNode; onClick: () => void }) {
  return (
    <a href={href} onClick={onClick} className="block px-4 py-2.5 text-sm font-medium text-slate-600 rounded-lg hover:bg-slate-50 transition-colors">
      {children}
    </a>
  );
}
