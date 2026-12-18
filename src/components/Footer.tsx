import React from 'react';
import { Heart, Github, Shield, GraduationCap } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-slate-800 text-center md:text-left">
          
          {/* Logo & Tagline */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-center md:justify-start gap-2 text-white font-extrabold text-lg">
              <span>🎓</span>
              <span>SkillSwap</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-900/60 text-indigo-300 border border-indigo-700/50">
                Student Exchange
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-sm">
              Connecting university students for reciprocal peer mentoring, mock interviews, and skill exchanges.
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-slate-300">
            <a href="#home" className="hover:text-white transition-colors">Home</a>
            <a href="#discover" className="hover:text-white transition-colors">Discover</a>
            <a href="#profile" className="hover:text-white transition-colors">Profile</a>
            <a href="#dashboard" className="hover:text-white transition-colors">Dashboard</a>
          </div>
        </div>

        {/* Bottom Bar matching user prompt text */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 SkillSwap | Learn from your peers 🚀</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-400">
              Made for student peer learning
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
