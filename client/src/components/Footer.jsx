import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Heart, Shield, CheckCircle } from 'lucide-react';
import { BENGALURU_LOCALITIES } from '../data/localities';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center text-white shadow-md">
                <MapPin className="w-5 h-5 fill-white/20 text-white" />
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">
                Nearby<span className="text-blue-400">.</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Bengaluru’s hyper-local home and on-demand service marketplace. Connecting verified plumbers, electricians, tutors, cleaners, and salon experts directly with residents across the Garden City.
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1 text-blue-400">
                <Shield className="w-4 h-4" /> 100% Verified
              </span>
              <span className="flex items-center gap-1 text-sky-400">
                <CheckCircle className="w-4 h-4" /> Upfront Pricing
              </span>
            </div>
          </div>

          {/* Popular Bengaluru Localities */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Popular Localities
            </h4>
            <ul className="space-y-2 text-sm">
              {BENGALURU_LOCALITIES.slice(0, 5).map((loc) => (
                <li key={loc.name}>
                  <Link
                    to={`/search?area=${encodeURIComponent(loc.name)}`}
                    className="hover:text-blue-400 transition"
                  >
                    {loc.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Top Service Categories */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Services
            </h4>
            <ul className="space-y-2 text-sm">
              {['Electrician', 'Plumber', 'Cleaning', 'Salon', 'Tutoring', 'Carpentry'].map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/search?category=${encodeURIComponent(cat)}`}
                    className="hover:text-blue-400 transition"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* For Partners & Legal */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              For Professionals
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/signup?role=provider" className="text-blue-400 hover:underline">
                  Join as Service Provider
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-blue-400 transition">
                  Provider Sign In
                </Link>
              </li>
              <li>
                <span className="text-xs text-slate-500">MongoDB Local Compass Sync</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Copyright & Bengaluru note */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Nearby Inc. Crafted with pride for Bengaluru, Karnataka.</p>
          <p className="flex items-center gap-1">
            Built for local discovery with custom interactive Bengaluru maps
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
