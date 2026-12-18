import React, { useState } from 'react';
import {
  GraduationCap,
  Sparkles,
  Bell,
  Search,
  User,
  LogOut,
  Compass,
  Repeat,
  Inbox,
  Award,
  TrendingUp,
  SlidersHorizontal,
  Palette,
  Users,
} from 'lucide-react';
import { AppView, UserProfile, Student } from '../types';
import { useTheme } from '../context/ThemeContext';
import { ThemeSelectorModal } from './ThemeSelectorModal';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderNavProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  currentUser: UserProfile;
  pendingRequestsCount: number;
  activeExchangesCount: number;
  unreadChatsCount?: number;
  isIPhoneMode?: boolean;
  onLogout: () => void;
  onOpenPassModal?: () => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  currentView,
  onNavigate,
  currentUser,
  pendingRequestsCount,
  activeExchangesCount,
  unreadChatsCount = 0,
  onLogout,
  onOpenPassModal,
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const { themeConfig } = useTheme();

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo and Brand */}
          <div className="flex items-center gap-4 lg:gap-6">
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 text-left group cursor-pointer focus:outline-none shrink-0"
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform shrink-0"
                style={{ backgroundColor: themeConfig.primaryColor }}
              >
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-extrabold text-sm sm:text-base text-slate-900 tracking-tight leading-tight">SkillSwap</span>
                </div>
                <p className="hidden sm:block text-[10px] text-slate-400 font-medium leading-tight">Campus Peer Learning</p>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1">
              <button
                onClick={() => onNavigate('home')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  currentView === 'home'
                    ? 'bg-indigo-50 text-indigo-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Home
              </button>
              <button
                onClick={() => onNavigate('chats')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  currentView === 'chats'
                    ? 'bg-emerald-50 text-emerald-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span>Chats</span>
                {unreadChatsCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-emerald-600 text-white text-[10px] flex items-center justify-center font-bold">
                    {unreadChatsCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => onNavigate('discover')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  currentView === 'discover' || currentView === 'quick-match'
                    ? 'bg-indigo-50 text-indigo-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Discover
              </button>
              <button
                onClick={() => onNavigate('campus-hub')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  currentView === 'campus-hub'
                    ? 'bg-indigo-50 text-indigo-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Campus Hub
              </button>
              <button
                onClick={() => onNavigate('exchanges')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  currentView === 'exchanges' || currentView === 'session'
                    ? 'bg-indigo-50 text-indigo-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span>Exchanges</span>
                {activeExchangesCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-emerald-500 text-white text-[10px] flex items-center justify-center font-bold">
                    {activeExchangesCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => onNavigate('requests')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  currentView === 'requests'
                    ? 'bg-indigo-50 text-indigo-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span>Requests</span>
                {pendingRequestsCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] flex items-center justify-center font-bold">
                    {pendingRequestsCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => onNavigate('progress')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  currentView === 'progress'
                    ? 'bg-indigo-50 text-indigo-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Roadmap
              </button>
              <button
                onClick={() => onNavigate('community')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  currentView === 'community'
                    ? 'bg-indigo-50 text-indigo-700 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Leaderboard
              </button>
            </nav>
          </div>

          {/* Right Section: Campus Pass, Themes, Points, Notifications & Profile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Campus Pass Button */}
            {onOpenPassModal && (
              <button
                onClick={onOpenPassModal}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-all cursor-pointer border border-indigo-200/80 shadow-2xs"
                title="Open Campus QR Pass"
              >
                <span className="text-xs">🎟️</span>
                <span className="hidden sm:inline">Campus Pass</span>
              </button>
            )}

            {/* Mobile App PWA & Play Store Install Button */}
            <PWAInstallButton variant="pill" />

            {/* Quick Theme Switcher Button */}
            <button
              onClick={() => setIsThemeModalOpen(true)}
              className="flex items-center gap-1 px-2 py-1.5 rounded-xl border border-slate-200/90 hover:border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all cursor-pointer shadow-2xs group"
              title={`Active Theme: ${themeConfig.name}. Click to change.`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full ring-1 ring-slate-300 shadow-2xs group-hover:scale-110 transition-transform shrink-0"
                style={{ backgroundColor: themeConfig.primaryColor }}
              />
              <span className="text-slate-800 text-[10px] sm:text-[11px] font-bold whitespace-nowrap hidden sm:inline">{themeConfig.name}</span>
              <Palette className="w-3 h-3 text-slate-400 group-hover:text-indigo-600 transition-colors shrink-0" />
            </button>

            {/* Quick Points Badge */}
            <button
              onClick={() => onNavigate('community')}
              className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-amber-50/90 hover:bg-amber-100/80 border border-amber-200/80 text-amber-800 text-xs font-bold transition-all shadow-xs cursor-pointer group"
              title="Skill Points - Click to view Community Leaderboard"
            >
              <span className="text-xs">⚡</span>
              <span className="text-xs font-bold">{currentUser.points}</span>
              <span className="text-[10px] font-medium text-amber-700 hidden sm:inline">pts</span>
            </button>

            {/* Quick Request Notifications */}
            <button
              onClick={() => onNavigate('requests')}
              className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Skill Requests"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />
              {pendingRequestsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-1.5 ring-white"></span>
              )}
            </button>

            {/* User Profile Pill & Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-1.5 p-0.5 sm:pr-2 rounded-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all cursor-pointer"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200"
                />
                <div className="hidden sm:block text-left text-xs">
                  <p className="font-semibold text-slate-800 leading-tight truncate max-w-[100px]">
                    {currentUser.name.split(' ')[0]}
                  </p>
                  <p className="text-[10px] text-slate-400 font-medium">Profile</p>
                </div>
              </button>

              {/* Dropdown Menu */}
              {isUserMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl shadow-slate-300/40 border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="font-bold text-sm text-slate-900">{currentUser.name}</p>
                      <p className="text-xs text-slate-500 truncate">{currentUser.college}</p>
                      <div className="mt-2 flex items-center gap-2 text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{currentUser.streakDays}-day active learning streak</span>
                      </div>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onNavigate('profile');
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                      >
                        <User className="w-4 h-4 text-slate-400" />
                        <span>My Profile & Settings</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setIsThemeModalOpen(true);
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                      >
                        <Palette className="w-4 h-4 text-slate-400" />
                        <span className="flex-1">Change Theme</span>
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: themeConfig.primaryColor }}
                        />
                      </button>
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onNavigate('my-skills');
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                      >
                        <SlidersHorizontal className="w-4 h-4 text-slate-400" />
                        <span>Manage My Skills</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onNavigate('progress');
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                      >
                        <TrendingUp className="w-4 h-4 text-slate-400" />
                        <span>Learning Progress</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onNavigate('community');
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                      >
                        <Award className="w-4 h-4 text-slate-400" />
                        <span>Achievements & Leaderboard</span>
                      </button>
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onLogout();
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2.5 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-red-500" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Theme Picker Modal */}
      <ThemeSelectorModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
      />
    </>
  );
};

