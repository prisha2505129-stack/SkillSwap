import React from 'react';
import { UserProfile, SwapRequest } from '../types';
import { Sparkles, Bell, Award, UserCheck } from 'lucide-react';

interface HeaderProps {
  user: UserProfile;
  pendingRequests: SwapRequest[];
  onShowLogin: () => void;
  onOpenRequests: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  pendingRequests,
  onShowLogin,
  onOpenRequests,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between">
        {/* Logo */}
        <a 
          href="#home" 
          className="logo flex items-center gap-2.5 text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 hover:opacity-90 transition-opacity"
        >
          <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-200">
            🎓
          </span>
          <span className="bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-700 bg-clip-text text-transparent">
            SkillSwap
          </span>
          <span className="hidden sm:inline-block text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60">
            Student Exchange
          </span>
        </a>

        {/* Navigation Links */}
        <nav className="flex items-center gap-1 sm:gap-6 text-sm font-semibold text-slate-600">
          <a
            href="#home"
            className="px-3 py-2 rounded-lg hover:text-indigo-600 hover:bg-slate-50 transition-colors"
          >
            Home
          </a>
          <a
            href="#discover"
            className="px-3 py-2 rounded-lg hover:text-indigo-600 hover:bg-slate-50 transition-colors"
          >
            Discover
          </a>
          <a
            href="#profile"
            className="px-3 py-2 rounded-lg hover:text-indigo-600 hover:bg-slate-50 transition-colors"
          >
            Profile
          </a>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          {/* Quick Points Indicator */}
          <a
            href="#dashboard"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200/70 text-amber-800 text-xs font-bold hover:bg-amber-100 transition-colors"
            title="Your Skill Points"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
            <span>{user.points} pts</span>
          </a>

          {/* Pending Swaps Notification Button */}
          {pendingRequests.length > 0 && (
            <button
              onClick={onOpenRequests}
              className="relative p-2 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
              title={`${pendingRequests.length} pending exchange requests`}
              aria-label="Pending exchange requests"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {pendingRequests.length}
              </span>
            </button>
          )}

          {/* Login / Active User Profile Button */}
          <button
            id="loginButton"
            className="login-btn flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-sm hover:shadow transition-all active:scale-95"
            onClick={onShowLogin}
          >
            <img
              src={user.avatar}
              alt={user.name}
              className="w-5 h-5 rounded-full object-cover border border-slate-600"
              referrerPolicy="no-referrer"
            />
            <span className="hidden sm:inline">{user.name.split(' ')[0]}</span>
            <span className="sm:hidden">Login</span>
          </button>
        </div>
      </div>
    </header>
  );
};
