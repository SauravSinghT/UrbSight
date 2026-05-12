import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import {
  Droplets, Zap, Route, Trash2, Waves, Lightbulb, Bus, AlertTriangle,
  ArrowRight, CheckCircle2, Shield, Users, FileText, Clock, Sparkles,
  ChevronRight, MapPin, BarChart3, UserPlus, Send, Eye, MessageSquare,
  TrendingUp, Award, Headphones, ChevronDown, Star, X,
} from 'lucide-react';

/* ─── Scroll Reveal Hook ─── */
function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setRevealed(true); observer.unobserve(el); } },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, revealed };
}

/* ─── Animated Counter ─── */
function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const { ref, revealed } = useScrollReveal();

  useEffect(() => {
    if (!revealed) return;
    let start = 0;
    const duration = 2000;
    const stepTime = 20;
    const steps = duration / stepTime;
    const increment = target / steps;
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, stepTime);
    return () => clearInterval(timer);
  }, [revealed, target]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

/* ─── 3D Tilt Card ─── */
function TiltCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / 12;
    const rotateY = (centerX - x) / 12;
    card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  }, []);

  const handleMouseLeave = useCallback(() => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale(1)';
  }, []);

  return (
    <div
      ref={cardRef}
      className={`tilt-card card-glow ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transition: 'transform 0.15s ease, box-shadow 0.3s ease' }}
    >
      {children}
    </div>
  );
}

/* ─── Data ─── */
const features = [
  { icon: FileText, title: 'File Complaints', desc: 'Report civic issues with photos, precise location, and detailed descriptions in under a minute.', stat: '< 1 min' },
  { icon: Sparkles, title: 'AI Verification', desc: 'Complaints are automatically verified, categorized, and routed to the correct department.', stat: '95% accuracy' },
  { icon: Users, title: 'Smart Assignment', desc: 'Ground duty officers are auto-assigned based on workload, expertise, and proximity.', stat: '24hr assign' },
  { icon: Clock, title: 'Real-time Tracking', desc: 'Track your complaint from filing to resolution with live status updates and notifications.', stat: 'Live updates' },
  { icon: Shield, title: 'Admin Dashboard', desc: 'City administrators get full oversight with officer management and complaint analytics.', stat: 'Full control' },
  { icon: BarChart3, title: 'Analytics & Insights', desc: 'Detailed charts, heatmaps, and reports to identify recurring civic problems by area.', stat: '13 districts' },
];

const categories = [
  { icon: Droplets, label: 'Water Supply', color: 'from-blue-500 to-blue-600', count: 342, example: 'No water supply for 3 days in Ward 5', resolved: 280 },
  { icon: Zap, label: 'Electricity', color: 'from-amber-500 to-amber-600', count: 287, example: 'Power outage in Shanti Colony', resolved: 230 },
  { icon: Route, label: 'Roads & Potholes', color: 'from-slate-600 to-slate-700', count: 521, example: 'Large pothole on NH-58 near bus stand', resolved: 380 },
  { icon: Trash2, label: 'Garbage', color: 'from-green-500 to-green-600', count: 198, example: 'Garbage not collected for 2 weeks', resolved: 170 },
  { icon: Waves, label: 'Drainage', color: 'from-cyan-500 to-cyan-600', count: 156, example: 'Blocked drain causing flooding', resolved: 120 },
  { icon: Lightbulb, label: 'Street Lights', color: 'from-yellow-400 to-yellow-500', count: 234, example: 'Broken street light near market', resolved: 200 },
  { icon: Bus, label: 'Transport', color: 'from-rose-500 to-rose-600', count: 89, example: 'Bus stop shelter damaged', resolved: 65 },
  { icon: AlertTriangle, label: 'Encroachment', color: 'from-red-500 to-red-600', count: 112, example: 'Footpath occupied by vendors', resolved: 78 },
];

const steps = [
  { num: '01', icon: FileText, title: 'File a Complaint', desc: 'Select category, describe the issue, attach a photo, and pin the location on the map.' },
  { num: '02', icon: Sparkles, title: 'AI Verification', desc: 'Our system verifies the complaint, checks for duplicates, and assigns a priority level.' },
  { num: '03', icon: Users, title: 'Officer Assigned', desc: 'A ground duty officer is assigned based on workload, expertise, and proximity.' },
  { num: '04', icon: CheckCircle2, title: 'Issue Resolved', desc: 'Track progress in real time, receive notifications, and confirm resolution.' },
];

const stats = [
  { value: 2500, suffix: '+', label: 'Complaints Filed', icon: FileText },
  { value: 1800, suffix: '+', label: 'Issues Resolved', icon: CheckCircle2 },
  { value: 13, suffix: '', label: 'Districts Covered', icon: MapPin },
  { value: 50, suffix: '+', label: 'Ground Officers', icon: Users },
];

const testimonials = [
  { name: 'Rajesh Kumar', role: 'Resident, Dehradun', text: 'Filed a pothole complaint and it was resolved within a week. The tracking feature kept me informed throughout.', avatar: 'RK', rating: 5 },
  { name: 'Priya Sharma', role: 'Resident, Haridwar', text: 'Water supply issue was addressed in just 3 days. This platform truly connects citizens to the right officers.', avatar: 'PS', rating: 5 },
  { name: 'Anil Rawat', role: 'Ground Officer, Nainital', text: 'The auto-assignment system saves hours of manual work. I can focus on resolving issues instead of managing assignments.', avatar: 'AR', rating: 5 },
  { name: 'Sunita Devi', role: 'Resident, Haldwani', text: 'Reported a broken street light and it was fixed in 2 days. Earlier I had to visit the office multiple times.', avatar: 'SD', rating: 4 },
];

const faqs = [
  { q: 'How do I file a complaint?', a: 'Simply register, select the problem category, describe the issue, attach a photo if possible, and submit. It takes less than a minute.' },
  { q: 'How will I know the status of my complaint?', a: 'You can track your complaint in real-time from your dashboard. You\'ll also receive email notifications at each status change.' },
  { q: 'How are officers assigned to my complaint?', a: 'Our AI system automatically assigns the best available ground duty officer based on their category expertise and current workload.' },
  { q: 'What if my complaint is not resolved in time?', a: 'If a complaint exceeds the expected resolution date, it is automatically escalated and flagged for the admin to take immediate action.' },
  { q: 'Is my personal information safe?', a: 'Yes, all data is encrypted and secured. Only authorized officers and admins in your city can view complaint details.' },
];

/* ─── Hero Particles ─── */
function HeroParticles() {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    size: Math.random() * 4 + 2,
    left: Math.random() * 100,
    delay: Math.random() * 8,
    duration: Math.random() * 6 + 8,
    opacity: Math.random() * 0.5 + 0.1,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle bg-emerald-400"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            opacity: p.opacity,
          }}
        />
      ))}
    </div>
  );
}

/* ─── Typing Effect ─── */
function TypingText({ words }: { words: string[] }) {
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentWord = words[wordIndex];
    const typingSpeed = 80;
    const deletingSpeed = 40;
    const pauseDuration = 1500;
    const timeout = isDeleting ? deletingSpeed : typingSpeed;

    if (!isDeleting && charIndex === currentWord.length) {
      const timer = setTimeout(() => setIsDeleting(true), pauseDuration);
      return () => clearTimeout(timer);
    }

    if (isDeleting && charIndex === 0) {
      setIsDeleting(false);
      setWordIndex((prev) => (prev + 1) % words.length);
      return;
    }

    const timer = setTimeout(() => {
      setCharIndex((prev) => prev + (isDeleting ? -1 : 1));
    }, timeout);

    return () => clearTimeout(timer);
  }, [charIndex, isDeleting, wordIndex, words]);

  return (
    <span className="text-shimmer typing-cursor">
      {words[wordIndex].substring(0, charIndex)}
    </span>
  );
}

/* ─── Live Complaint Ticker ─── */
function LiveComplaintTicker() {
  const [visibleIndex, setVisibleIndex] = useState(0);
  const liveComplaints = [
    { area: 'Dehradun', issue: 'Water supply disruption', time: '2 min ago' },
    { area: 'Haridwar', issue: 'Broken street light', time: '5 min ago' },
    { area: 'Nainital', issue: 'Garbage accumulation', time: '8 min ago' },
    { area: 'Rishikesh', issue: 'Pothole on main road', time: '12 min ago' },
    { area: 'Mussoorie', issue: 'Drainage overflow', time: '15 min ago' },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleIndex((prev) => (prev + 1) % liveComplaints.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mt-6 inline-flex items-center gap-3 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
        <span className="text-xs font-medium text-emerald-400">LIVE</span>
      </div>
      <div className="relative h-5 overflow-hidden w-64">
        {liveComplaints.map((c, i) => (
          <div
            key={i}
            className={`absolute inset-0 flex items-center gap-2 transition-all duration-500 ${
              i === visibleIndex ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-5'
            }`}
          >
            <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
            <span className="text-xs text-slate-300 truncate">
              <span className="text-white font-medium">{c.area}</span> - {c.issue}
            </span>
            <span className="text-[10px] text-slate-500 flex-shrink-0">{c.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── FAQ Accordion ─── */
function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border rounded-xl overflow-hidden transition-all duration-300 ${open ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 hover:border-slate-300'}`}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left"
      >
        <span className="text-sm font-semibold text-slate-900 pr-4">{q}</span>
        <ChevronDown className={`w-5 h-5 text-slate-400 flex-shrink-0 transition-transform duration-300 ${open ? 'rotate-180 text-emerald-500' : ''}`} />
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${open ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
        <p className="px-5 pb-5 text-sm text-slate-500 leading-relaxed">{a}</p>
      </div>
    </div>
  );
}

/* ─── Main Component ─── */
export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [showDemo, setShowDemo] = useState(false);

  const featuresReveal = useScrollReveal();
  const categoriesReveal = useScrollReveal();
  const stepsReveal = useScrollReveal();
  const statsReveal = useScrollReveal();
  const ctaReveal = useScrollReveal();
  const testimonialsReveal = useScrollReveal();
  const faqReveal = useScrollReveal();

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => setFormSubmitted(false), 3000);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* ─── Hero ─── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900" />
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(16,185,129,0.4) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(6,182,212,0.3) 0%, transparent 50%)',
        }} />
        <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <HeroParticles />

        {/* Floating map dots */}
        <div className="absolute top-1/4 right-1/4 w-3 h-3 bg-emerald-400 rounded-full map-dot" />
        <div className="absolute top-1/3 right-1/3 w-2 h-2 bg-cyan-400 rounded-full map-dot" style={{ animationDelay: '0.5s' }} />
        <div className="absolute bottom-1/3 left-1/3 w-2.5 h-2.5 bg-emerald-300 rounded-full map-dot" style={{ animationDelay: '1s' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="max-w-3xl">
            <div className="reveal-up inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full mb-8 floating-badge">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-medium text-emerald-300">Serving all 13 districts of Uttarakhand</span>
            </div>

            <h1 className="reveal-up reveal-delay-1 text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.1] tracking-tight mb-6">
              Your City,{' '}
              <br className="hidden sm:block" />
              <TypingText words={['Your Voice', 'Your Rights', 'Your Power', 'Your Future']} />
            </h1>

            <p className="reveal-up reveal-delay-2 text-lg sm:text-xl text-slate-300 leading-relaxed mb-8 max-w-2xl">
              Report civic problems like water shortages, power outages, potholes, and garbage issues. Get them verified, assigned, and resolved -- all from one platform.
            </p>

            <LiveComplaintTicker />

            <div className="reveal-up reveal-delay-3 flex flex-col sm:flex-row gap-4 mt-8">
              <Link
                to="/register"
                className="magnetic-btn inline-flex items-center justify-center gap-2 px-8 py-4 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 transition-all duration-300 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:-translate-y-1 active:translate-y-0"
              >
                <UserPlus className="w-5 h-5" />
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={() => setShowDemo(true)}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 hover:border-white/30 transition-all duration-300"
              >
                <Eye className="w-5 h-5" />
                See How It Works
              </button>
            </div>

            <div className="reveal-up reveal-delay-4 flex items-center gap-8 mt-12 pt-8 border-t border-white/10">
              {[
                { val: '2,500+', label: 'Complaints' },
                { val: '1,800+', label: 'Resolved' },
                { val: '72%', label: 'Resolution Rate' },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-bold text-white">{s.val}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
          <span className="text-xs text-slate-400">Scroll to explore</span>
          <div className="w-6 h-10 border-2 border-white/20 rounded-full flex justify-center pt-2">
            <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
          </div>
        </div>
      </section>

      {/* ─── Categories ─── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div ref={categoriesReveal.ref} className={`scroll-reveal ${categoriesReveal.revealed ? 'revealed' : ''} text-center mb-14`}>
            <p className="text-sm font-semibold text-emerald-600 mb-2 tracking-wider uppercase">What We Handle</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">Civic Issues We Resolve</h2>
            <p className="text-slate-500 mt-3 max-w-xl mx-auto">Click any category to see example complaints and resolution progress.</p>
          </div>

          <div ref={categoriesReveal.ref} className={`scroll-reveal ${categoriesReveal.revealed ? 'revealed' : ''} grid grid-cols-2 sm:grid-cols-4 gap-4`}>
            {categories.map(({ icon: Icon, label, color, count, example, resolved }, i) => (
              <TiltCard key={label} className="relative">
                <div
                  className={`flex flex-col items-center gap-3 p-6 rounded-xl border cursor-pointer transition-all duration-300 ${
                    activeCategory === i
                      ? 'border-emerald-300 bg-emerald-50 shadow-lg shadow-emerald-500/10'
                      : 'border-slate-200 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-500/5'
                  }`}
                  onClick={() => setActiveCategory(activeCategory === i ? null : i)}
                  style={{ transitionDelay: `${i * 50}ms` }}
                >
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg transition-transform duration-300 ${activeCategory === i ? 'scale-110' : ''}`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-sm font-semibold text-slate-700">{label}</span>
                  <span className="text-xs text-slate-400">{count} reported</span>

                  {activeCategory === i && (
                    <div className="w-full mt-1 pt-3 border-t border-emerald-200 animate-fade-in">
                      <div className="w-full bg-emerald-100 rounded-full h-1.5 mb-2">
                        <div className="bg-emerald-500 h-1.5 rounded-full transition-all duration-700" style={{ width: `${Math.round((resolved / count) * 100)}%` }} />
                      </div>
                      <p className="text-[10px] text-emerald-700 font-medium text-center">{Math.round((resolved / count) * 100)}% resolved</p>
                      <p className="text-[10px] text-slate-500 text-center mt-1 truncate">{example}</p>
                    </div>
                  )}

                  {activeCategory === i && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center animate-scale-in">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div ref={featuresReveal.ref} className={`scroll-reveal ${featuresReveal.revealed ? 'revealed' : ''} text-center mb-14`}>
            <p className="text-sm font-semibold text-emerald-600 mb-2 tracking-wider uppercase">Platform Features</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">Everything You Need</h2>
            <p className="text-slate-500 mt-3 max-w-xl mx-auto">A complete civic issue resolution platform powered by smart technology and real people.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, stat }, i) => {
              const reveal = useScrollReveal();
              return (
                <div key={title} ref={reveal.ref} className={`scroll-reveal ${reveal.revealed ? 'revealed' : ''}`} style={{ transitionDelay: `${i * 100}ms` }}>
                  <TiltCard>
                    <div className="bg-white rounded-xl border border-slate-200 p-7 h-full group hover:border-emerald-200 transition-all duration-300">
                      <div className="flex items-start justify-between mb-5">
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center group-hover:bg-emerald-500 transition-colors duration-300">
                          <Icon className="w-6 h-6 text-emerald-600 group-hover:text-white transition-colors duration-300" />
                        </div>
                        <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full group-hover:bg-emerald-100 transition-colors">
                          {stat}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
                      <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                    </div>
                  </TiltCard>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section id="how-it-works" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div ref={stepsReveal.ref} className={`scroll-reveal ${stepsReveal.revealed ? 'revealed' : ''} text-center mb-14`}>
            <p className="text-sm font-semibold text-emerald-600 mb-2 tracking-wider uppercase">Simple Process</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">How It Works</h2>
            <p className="text-slate-500 mt-3 max-w-xl mx-auto">Click any step to learn more. Four simple steps from complaint to resolution.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, i) => {
              const reveal = useScrollReveal();
              const isActive = activeStep === i;
              return (
                <div key={step.num} ref={reveal.ref} className={`scroll-reveal ${reveal.revealed ? 'revealed' : ''}`}>
                  <div
                    className={`relative group cursor-pointer transition-all duration-500 ${isActive ? 'scale-[1.03]' : ''}`}
                    onClick={() => setActiveStep(i)}
                  >
                    {i < steps.length - 1 && (
                      <div className="hidden lg:block absolute top-12 left-[60%] w-[80%] h-0.5">
                        <div className={`h-full bg-gradient-to-r ${isActive || activeStep > i ? 'from-emerald-400 to-emerald-300' : 'from-emerald-400 to-emerald-200'} ${stepsReveal.revealed ? 'step-line-animated' : ''}`} style={{ animationDelay: `${(i + 1) * 0.3}s` }} />
                      </div>
                    )}
                    <div className={`relative rounded-xl p-6 border transition-all duration-500 ${
                      isActive
                        ? 'bg-emerald-50 border-emerald-300 shadow-lg shadow-emerald-500/10'
                        : 'bg-slate-50 border-slate-200 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-500/5'
                    }`}>
                      <div className="flex items-center gap-3 mb-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg transition-all duration-300 ${
                          isActive ? 'bg-emerald-500 shadow-emerald-500/25 scale-110' : 'bg-emerald-500/70 shadow-emerald-500/15'
                        }`}>
                          {step.num}
                        </div>
                        <step.icon className={`w-5 h-5 transition-colors duration-300 ${isActive ? 'text-emerald-600' : 'text-emerald-400'}`} />
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">{step.title}</h3>
                      <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Stats ─── */}
      <section id="stats" className="py-24 bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(16,185,129,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(6,182,212,0.2) 0%, transparent 50%)',
        }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div ref={statsReveal.ref} className={`scroll-reveal ${statsReveal.revealed ? 'revealed' : ''} text-center mb-14`}>
            <p className="text-sm font-semibold text-emerald-400 mb-2 tracking-wider uppercase">Our Impact</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">Making a Difference in Uttarakhand</h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((s) => (
              <div key={s.label} className="text-center p-8 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/10 hover:border-emerald-500/30 transition-all duration-300 group hover:scale-105">
                <s.icon className="w-8 h-8 text-emerald-400 mx-auto mb-4 group-hover:scale-110 transition-transform" />
                <p className="text-4xl sm:text-5xl font-bold text-white mb-2">
                  <AnimatedCounter target={s.value} suffix={s.suffix} />
                </p>
                <p className="text-sm text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div ref={testimonialsReveal.ref} className={`scroll-reveal ${testimonialsReveal.revealed ? 'revealed' : ''} text-center mb-14`}>
            <p className="text-sm font-semibold text-emerald-600 mb-2 tracking-wider uppercase">Testimonials</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">What People Say</h2>
          </div>

          <div className="max-w-3xl mx-auto">
            <div className="relative bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 shadow-sm">
              <MessageSquare className="w-10 h-10 text-emerald-100 mb-4" />
              <div className="relative h-[200px]">
                {testimonials.map((t, i) => (
                  <div
                    key={t.name}
                    className={`absolute inset-0 transition-all duration-500 ${
                      i === activeTestimonial ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
                    }`}
                  >
                    <div className="flex gap-1 mb-3">
                      {Array.from({ length: 5 }).map((_, si) => (
                        <Star key={si} className={`w-4 h-4 ${si < t.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`} />
                      ))}
                    </div>
                    <p className="text-lg text-slate-600 leading-relaxed mb-6 italic">"{t.text}"</p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white font-semibold text-sm">
                        {t.avatar}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">{t.name}</p>
                        <p className="text-xs text-slate-400">{t.role}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-center gap-2 mt-6">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveTestimonial(i)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      i === activeTestimonial ? 'bg-emerald-500 w-6' : 'bg-slate-300 hover:bg-slate-400 w-2'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Trust Badges ─── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              { icon: TrendingUp, title: '72% Resolution Rate', desc: 'Majority of complaints are resolved within the target timeframe.' },
              { icon: Award, title: 'Government Approved', desc: 'Recognized by Uttarakhand Urban Development Department.' },
              { icon: Headphones, title: '24/7 Support', desc: 'Our support team is available around the clock for urgent issues.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4 p-5 rounded-xl hover:bg-emerald-50/50 transition-colors duration-300 group cursor-default">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-100 transition-colors">
                  <Icon className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">{title}</h4>
                  <p className="text-xs text-slate-500 mt-1">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div ref={faqReveal.ref} className={`scroll-reveal ${faqReveal.revealed ? 'revealed' : ''} text-center mb-12`}>
            <p className="text-sm font-semibold text-emerald-600 mb-2 tracking-wider uppercase">Common Questions</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq) => (
              <FAQItem key={faq.q} q={faq.q} a={faq.a} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div ref={ctaReveal.ref} className={`scroll-reveal ${ctaReveal.revealed ? 'revealed' : ''}`}>
            <div className="bg-gradient-to-br from-emerald-50 via-white to-cyan-50 rounded-2xl p-12 border border-emerald-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-cyan-500/5 rounded-full translate-y-1/2 -translate-x-1/2" />

              <div className="relative">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-6" />
                <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">Ready to Make Your City Better?</h2>
                <p className="text-slate-500 mb-8 max-w-lg mx-auto">
                  Join thousands of citizens who are actively improving their neighborhoods. File your first complaint today.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    to="/register"
                    className="magnetic-btn inline-flex items-center justify-center gap-2 px-8 py-4 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 transition-all duration-300 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:-translate-y-1"
                  >
                    <UserPlus className="w-5 h-5" />
                    Create Your Account
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 hover:border-slate-400 transition-all duration-300"
                  >
                    Sign In
                    <ChevronRight className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Contact ─── */}
      <section id="contact" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-emerald-600 mb-2 tracking-wider uppercase">Get In Touch</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">Contact Us</h2>
            <p className="text-slate-500 mt-3">Have questions? We'd love to hear from you.</p>
          </div>

          <div className="max-w-xl mx-auto">
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all bg-white"
                  />
                  {formData.name && <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />}
                </div>
                <div className="relative">
                  <input
                    type="email"
                    placeholder="Your Email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all bg-white"
                  />
                  {formData.email.includes('@') && <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />}
                </div>
              </div>
              <input
                type="text"
                placeholder="Subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="w-full px-4 py-3.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all bg-white"
              />
              <textarea
                rows={4}
                placeholder="Your Message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-4 py-3.5 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all resize-none bg-white"
              />
              <button
                type="submit"
                disabled={!formData.name || !formData.email || !formData.message}
                className="w-full py-3.5 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 transition-all duration-300 shadow-lg shadow-emerald-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {formSubmitted ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    Message Sent!
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ─── Demo Modal ─── */}
      {showDemo && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowDemo(false)}>
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="relative bg-gradient-to-br from-emerald-500 to-cyan-500 p-8 text-white">
              <button onClick={() => setShowDemo(false)} className="absolute top-4 right-4 text-white/70 hover:text-white">
                <X className="w-5 h-5" />
              </button>
              <Eye className="w-12 h-12 mb-4 opacity-80" />
              <h3 className="text-2xl font-bold">How UrbSight Works</h3>
              <p className="text-white/80 mt-2 text-sm">See the complete journey from complaint to resolution</p>
            </div>
            <div className="p-8 space-y-4">
              {steps.map((step) => (
                <div key={step.num} className="flex items-start gap-4 group">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-500 transition-colors">
                    <span className="text-xs font-bold text-emerald-600 group-hover:text-white transition-colors">{step.num}</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">{step.title}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{step.desc}</p>
                  </div>
                </div>
              ))}
              <div className="pt-4">
                <Link
                  to="/register"
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 transition-all"
                >
                  Try It Now
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
