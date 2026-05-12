import { MapPin, Mail, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-lg bg-emerald-500 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">UrbSight</span>
            </div>
            <p className="text-sm leading-relaxed">
              Empowering citizens of Uttarakhand to report and resolve civic issues efficiently through technology.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="/#features" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="/#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
              <li><a href="/#stats" className="hover:text-white transition-colors">Impact</a></li>
              <li><a href="/register" className="hover:text-white transition-colors">Get Started</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Categories</h4>
            <ul className="space-y-2.5 text-sm">
              <li>Water Supply</li>
              <li>Electricity</li>
              <li>Road & Infrastructure</li>
              <li>Garbage & Sanitation</li>
              <li>Drainage & Sewage</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Contact</h4>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-2"><Mail className="w-4 h-4" /> support@urbsight.in</li>
              <li className="flex items-center gap-2"><Phone className="w-4 h-4" /> +91-135-1234567</li>
              <li className="flex items-center gap-2"><MapPin className="w-4 h-4" /> Dehradun, Uttarakhand</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs">&copy; 2026 UrbSight. All rights reserved.</p>
          <p className="text-xs">Made for the people of Uttarakhand</p>
        </div>
      </div>
    </footer>
  );
}
