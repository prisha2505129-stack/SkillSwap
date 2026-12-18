import React, { useState, useEffect } from 'react';
import {
  Search,
  BookOpen,
  Share2,
  Repeat,
  Inbox,
  Sparkles,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Flame,
  Award,
  Users,
  Compass,
  Zap,
  Calendar,
  Clock,
  Smartphone,
  Download,
} from 'lucide-react';
import { UserProfile, Student, SkillCategory, AppView, ExchangeSession } from '../types';
import { PWAInstallButton } from './PWAInstallButton';
import { MobileAppInstallModal } from './MobileAppInstallModal';

interface HomeScreenProps {
  currentUser: UserProfile;
  students: Student[];
  sessions?: ExchangeSession[];
  activeExchangesCount: number;
  pendingRequestsCount: number;
  onNavigate: (view: AppView) => void;
  onSearchSkill: (term: string) => void;
  onSelectCategory: (category: SkillCategory) => void;
  onOpenStudentProfile: (student: Student) => void;
  onQuickMatch?: (matchedPeer?: Student) => void;
  onOpenPassModal?: () => void;
  isIPhoneMode?: boolean;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  currentUser,
  students,
  sessions = [],
  activeExchangesCount,
  pendingRequestsCount,
  onNavigate,
  onSearchSkill,
  onSelectCategory,
  onOpenStudentProfile,
  onQuickMatch,
  onOpenPassModal,
  isIPhoneMode = false,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [currentRealTime, setCurrentRealTime] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentRealTime(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const realDateFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  // Find the most active available peer across campus
  const getMostActiveAvailablePeer = (): Student | undefined => {
    const availablePeers = (students || []).filter(
      (s) =>
        (s.status === 'online' || s.status === 'available') &&
        s.id !== currentUser.id &&
        s.rollNumber !== currentUser.rollNumber
    );

    const pool = availablePeers.length > 0 ? availablePeers : (students || []).filter((s) => s.id !== currentUser.id);

    return [...pool].sort((a, b) => {
      const aScore = (a.sessionsHelped || 0) * 10 + (a.reviewsCount || 0) * 2 + (a.rating || 0);
      const bScore = (b.sessionsHelped || 0) * 10 + (b.reviewsCount || 0) * 2 + (b.rating || 0);
      return bScore - aScore;
    })[0] || pool[0];
  };

  const mostActivePeer = getMostActiveAvailablePeer();

  const handleQuickConnect = () => {
    const targetPeer = getMostActiveAvailablePeer();
    if (onQuickMatch) {
      onQuickMatch(targetPeer);
    } else if (targetPeer && onOpenStudentProfile) {
      onOpenStudentProfile(targetPeer);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSearchSkill(searchInput.trim());
      onNavigate('discover');
    }
  };

  const handleChipClick = (skill: string) => {
    onSearchSkill(skill);
    onNavigate('discover');
  };

  const getSkillIcon = (name: string): string => {
    const lower = name.toLowerCase();
    if (lower.includes('react') || lower.includes('code') || lower.includes('python') || lower.includes('dev')) return '💻';
    if (lower.includes('figma') || lower.includes('design') || lower.includes('ui')) return '🎨';
    if (lower.includes('french') || lower.includes('german') || lower.includes('japanese') || lower.includes('english')) return '🌍';
    if (lower.includes('speaking') || lower.includes('debate') || lower.includes('comm')) return '🎤';
    if (lower.includes('math') || lower.includes('calculus') || lower.includes('linear') || lower.includes('dsa') || lower.includes('sql')) return '📐';
    if (lower.includes('guitar') || lower.includes('music') || lower.includes('piano')) return '🎸';
    return '✨';
  };

  const userGoalSkills = (currentUser.learnSkills || []).map((skill) => ({
    name: skill,
    category: 'Programming' as SkillCategory,
    icon: getSkillIcon(skill),
    isGoal: true,
  }));

  const fallbackSkills = [
    { name: 'React & Tailwind', category: 'Programming' as SkillCategory, icon: '⚛️', isGoal: false },
    { name: 'UI/UX in Figma', category: 'Design' as SkillCategory, icon: '🎨', isGoal: false },
    { name: 'Conversational French', category: 'Languages' as SkillCategory, icon: '🥖', isGoal: false },
    { name: 'Public Speaking', category: 'Communication' as SkillCategory, icon: '🎤', isGoal: false },
    { name: 'Calculus III & Linear Algebra', category: 'Academics' as SkillCategory, icon: '📐', isGoal: false },
    { name: 'Acoustic Guitar', category: 'Music' as SkillCategory, icon: '🎸', isGoal: false },
  ];

  const recommendedSkills = [
    ...userGoalSkills,
    ...fallbackSkills.filter((f) => !userGoalSkills.some((u) => u.name.toLowerCase() === f.name.toLowerCase())),
  ].slice(0, 6);

  const allRegisteredCount = 1 + (students || []).length;
  const countStudentsInCategory = (categoryName: SkillCategory): string => {
    const peerCount = (students || []).filter((s) => s.category === categoryName).length;
    const selfMatch = currentUser.category === categoryName ? 1 : 0;
    const total = peerCount + selfMatch;
    return `${total} ${total === 1 ? 'student' : 'students'}`;
  };

  const completedSessionsCount = (sessions || []).filter((s) => s.status === 'completed').length;
  const totalSessionHours = Math.round(
    Math.max(
      currentUser.learningHours || 0,
      (sessions || []).reduce((sum, s) => sum + (s.hoursLogged || 0), 0)
    )
  );

  const popularSkillCategories = [
    { name: 'Programming', count: countStudentsInCategory('Programming'), icon: '💻', color: 'from-blue-500/10 to-indigo-500/10 border-indigo-200 text-indigo-700' },
    { name: 'Design', count: countStudentsInCategory('Design'), icon: '🎨', color: 'from-purple-500/10 to-pink-500/10 border-purple-200 text-purple-700' },
    { name: 'Languages', count: countStudentsInCategory('Languages'), icon: '🌍', color: 'from-emerald-500/10 to-teal-500/10 border-emerald-200 text-emerald-700' },
    { name: 'Communication', count: countStudentsInCategory('Communication'), icon: '🎙️', color: 'from-amber-500/10 to-orange-500/10 border-amber-200 text-amber-700' },
    { name: 'Academics', count: countStudentsInCategory('Academics'), icon: '📚', color: 'from-rose-500/10 to-red-500/10 border-rose-200 text-rose-700' },
    { name: 'Music', count: countStudentsInCategory('Music'), icon: '🎵', color: 'from-violet-500/10 to-fuchsia-500/10 border-violet-200 text-violet-700' },
    { name: 'Photography', count: countStudentsInCategory('Photography'), icon: '📷', color: 'from-sky-500/10 to-cyan-500/10 border-sky-200 text-sky-700' },
    { name: 'Sports', count: countStudentsInCategory('Sports'), icon: '🏸', color: 'from-lime-500/10 to-emerald-500/10 border-lime-200 text-lime-700' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8 pb-24 lg:pb-12">
      {/* 1. Hero Greeting Banner */}
      <div className="relative overflow-hidden theme-hero-banner bg-indigo-700 text-white rounded-3xl p-5 sm:p-8 lg:p-10 shadow-xl shadow-indigo-200/50">
        <div className="relative z-10 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 mb-3.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-bold text-white border border-white/30 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              <span>Peer Learning Community</span>
            </div>

            {/* Real Live Campus Date & Clock */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/40 backdrop-blur-md text-[11px] font-medium text-white/95 border border-white/20 shadow-xs">
              <Calendar className="w-3.5 h-3.5 text-amber-300" />
              <span>{realDateFormatted}</span>
              <span className="opacity-40">•</span>
              <Clock className="w-3.5 h-3.5 text-emerald-300" />
              <span className="font-mono font-bold tracking-tight text-emerald-200">{currentRealTime}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>

            {/* Mobile Campus Pass Pill */}
            {onOpenPassModal && (
              <button
                type="button"
                onClick={onOpenPassModal}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-bold shadow-xs transition-colors cursor-pointer"
              >
                <span>🎟️ Digital Pass</span>
              </button>
            )}
          </div>

          <h1 className={`${isIPhoneMode ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'} font-black text-white tracking-tight mb-2 drop-shadow-xs`}>
            Welcome back, {currentUser?.name ? currentUser.name.split(' ')[0] : 'Student'}! 👋
          </h1>
          <p className={`text-white/95 ${isIPhoneMode ? 'text-sm sm:text-base mb-6' : 'text-base sm:text-lg mb-8'} font-medium leading-relaxed drop-shadow-xs`}>
            What would you like to learn or share today?
          </p>

          {/* Interactive Search Bar inside Hero */}
          <form onSubmit={handleSearchSubmit} className="relative max-w-xl">
            <div className="relative flex items-center bg-white rounded-2xl shadow-lg border border-white/20">
              <Search className="w-5 h-5 text-slate-400 absolute left-4" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search skills (e.g., Python, Figma, French, Debate)..."
                className="w-full pl-12 pr-28 py-3.5 bg-transparent text-slate-900 placeholder:text-slate-500 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-white/40"
              />
              <button
                type="submit"
                className="absolute right-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-md cursor-pointer"
              >
                Find Peers
              </button>
            </div>

            {/* Instant Quick Skill Suggestions + Quick Connect Button */}
            <div className="flex flex-wrap items-center justify-between gap-2 mt-3.5 text-xs text-white">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-extrabold text-white text-[11px] uppercase tracking-wider">Try:</span>
                {['Python', 'React', 'DSA', 'Figma', 'German', 'Acoustic Guitar', 'Chess', 'Photography'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      onSearchSkill(term);
                      onNavigate('discover');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-bold backdrop-blur-xs transition-colors cursor-pointer border border-white/30 shadow-2xs"
                  >
                    {term}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleQuickConnect}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95"
              >
                <Zap className="w-3.5 h-3.5 fill-slate-950" />
                <span>Quick Connect</span>
              </button>
            </div>
          </form>
        </div>

        {/* Decorative background circles */}
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute right-20 top-4 w-40 h-40 bg-white/10 rounded-full blur-xl pointer-events-none" />
      </div>

      {/* Quick Connect Featured Matching Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-5 sm:p-6 text-white border border-indigo-500/30 shadow-lg relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black shadow-md shadow-amber-400/20 shrink-0">
              <Zap className="w-6 h-6 fill-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-extrabold text-white text-base">Instant Peer Matching</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {students.filter((s) => s.status === 'online' || s.status === 'available').length} Active Peers Available
                </span>
              </div>
              <p className="text-xs text-indigo-200 mt-1">
                {mostActivePeer ? (
                  <>
                    Automatically matches with top peer <strong className="text-white font-bold">{mostActivePeer.name}</strong> ({mostActivePeer.sessionsHelped} sessions completed • ⭐ {mostActivePeer.rating})
                  </>
                ) : (
                  'Match immediately with the most active available peer on campus.'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleQuickConnect}
            className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 active:scale-95"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            <span>Quick Connect</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Ambient glow decoration */}
        <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Mobile App & Google Play Store Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 rounded-3xl p-5 sm:p-6 text-white shadow-lg relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white p-1.5 flex items-center justify-center shrink-0 shadow-md">
              <img src="/icon.svg" alt="SkillSwap" className="w-full h-full object-contain rounded-xl" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 text-white backdrop-blur-md">
                  Android & iOS Ready
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 flex items-center gap-1">
                  ⭐ Google Play Compatible
                </span>
              </div>
              <h3 className="font-extrabold text-white text-base mt-0.5">Install SkillSwap on your Phone</h3>
              <p className="text-xs text-emerald-100 mt-0.5">
                Install directly to your homescreen in 1-tap, or package as a signed Android APK (.aab) for the Google Play Store.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setIsInstallModalOpen(true)}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 font-extrabold text-xs shadow-md transition-all hover:scale-105 cursor-pointer flex items-center justify-center gap-2"
            >
              <Smartphone className="w-4 h-4 text-emerald-600" />
              <span>Install & Play Store</span>
            </button>
          </div>
        </div>
        <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-white/10 rounded-full blur-xl pointer-events-none" />
      </div>

      {/* 2. Quick-Access Cards (All Clickable!) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Quick Actions</h2>
          <span className="text-xs font-medium text-slate-500">Tap any card to jump right in</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {/* Card 1: Quick Match Swiper */}
          <button
            onClick={() => onNavigate('quick-match')}
            className="text-left p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-amber-400 hover:shadow-md hover:-translate-y-0.5 transition-all group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
              <Zap className="w-5 h-5 fill-amber-500" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm group-hover:text-amber-600 transition-colors">
              Quick Match
            </h3>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Swipe peer cards to connect.
            </p>
          </button>

          {/* Card 2: Campus Study Hub */}
          <button
            onClick={() => onNavigate('campus-hub')}
            className="text-left p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-emerald-400 hover:shadow-md hover:-translate-y-0.5 transition-all group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm group-hover:text-emerald-600 transition-colors">
              Campus Hub
            </h3>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Study spots & live check-ins.
            </p>
          </button>

          {/* Card 3: Learn a Skill */}
          <button
            onClick={() => {
              onSearchSkill('');
              onNavigate('discover');
            }}
            className="text-left p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-indigo-300 hover:shadow-md hover:-translate-y-0.5 transition-all group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm group-hover:text-indigo-600 transition-colors">
              Discover Skills
            </h3>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Find peers who teach what you want.
            </p>
          </button>

          {/* Card 4: Share a Skill */}
          <button
            onClick={() => onNavigate('my-skills')}
            className="text-left p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-purple-300 hover:shadow-md hover:-translate-y-0.5 transition-all group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
              <Share2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm group-hover:text-purple-600 transition-colors">
              Share a Skill
            </h3>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              List what you know and teach.
            </p>
          </button>

          {/* Card 5: My Exchanges */}
          <button
            onClick={() => onNavigate('exchanges')}
            className="text-left p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-indigo-400 hover:shadow-md hover:-translate-y-0.5 transition-all group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform relative">
              <Repeat className="w-5 h-5" />
              {activeExchangesCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white"></span>
              )}
            </div>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm group-hover:text-indigo-600 transition-colors">
                Exchanges
              </h3>
              {activeExchangesCount > 0 && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  {activeExchangesCount}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Sessions, goals & meet links.
            </p>
          </button>

          {/* Card 6: Skill Requests */}
          <button
            onClick={() => onNavigate('requests')}
            className="text-left p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-rose-300 hover:shadow-md hover:-translate-y-0.5 transition-all group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform relative">
              <Inbox className="w-5 h-5" />
              {pendingRequestsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white"></span>
              )}
            </div>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm group-hover:text-rose-600 transition-colors">
                Requests
              </h3>
              {pendingRequestsCount > 0 && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800">
                  {pendingRequestsCount}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
              Incoming peer proposals.
            </p>
          </button>
        </div>
      </div>

      {/* 3. Recommended Skills (Clickable Chips) */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span>Recommended Skills for You</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                Matched to your goals
              </span>
            </h2>
            <p className="text-xs text-slate-500">Based on what you want to learn this semester</p>
          </div>

          <button
            onClick={() => onNavigate('discover')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            <span>Explore all skills</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {recommendedSkills.map((skill) => (
            <button
              key={skill.name}
              onClick={() => handleChipClick(skill.name)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-50 hover:bg-indigo-50 border border-slate-200/80 hover:border-indigo-300 text-slate-700 hover:text-indigo-700 text-xs font-semibold transition-all cursor-pointer group"
            >
              <span>{skill.icon}</span>
              <span>{skill.name}</span>
              <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
            </button>
          ))}
        </div>
      </div>

      {/* 4. Popular Skills Among Students */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Popular Categories</h2>
            <p className="text-xs text-slate-500">Trending skill exchanges across campus peers</p>
          </div>
          <button
            onClick={() => onNavigate('discover')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
          >
            View Directory
          </button>
        </div>

        <div className={`grid ${isIPhoneMode ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-8'} gap-3 sm:gap-4`}>
          {popularSkillCategories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => {
                onSelectCategory(cat.name as SkillCategory);
                onNavigate('discover');
              }}
              className={`p-3.5 sm:p-4 rounded-2xl border bg-gradient-to-b transition-all text-left group hover:scale-[1.02] cursor-pointer ${cat.color}`}
            >
              <div className="text-2xl mb-1.5">{cat.icon}</div>
              <h4 className="font-bold text-xs sm:text-sm text-slate-900 group-hover:underline">
                {cat.name}
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5 font-medium">{cat.count}</p>
            </button>
          ))}
        </div>
      </div>

      {/* 5. Student Skill Exchange Statistics */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-8 shadow-xl">
        <div className={`flex ${isIPhoneMode ? 'flex-col' : 'flex-col md:flex-row'} items-start ${isIPhoneMode ? '' : 'md:items-center'} justify-between gap-4 sm:gap-6`}>
          <div>
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">
              <TrendingUp className="w-4 h-4" />
              <span>SkillSwap Campus Impact</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Peer Exchanges in Action
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-md">
              Students helping students learn faster without tuition or tutor costs.
            </p>
          </div>

          <button
            onClick={() => onNavigate('community')}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2.5 px-4 sm:px-5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-900/50 shrink-0"
          >
            <Award className="w-4 h-4 text-amber-300" />
            <span>View Community Leaderboard</span>
          </button>
        </div>

        <div className={`grid ${isIPhoneMode ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-4'} gap-3 sm:gap-4 mt-6 pt-5 border-t border-slate-800`}>
          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60">
            <p className="text-2xl sm:text-3xl font-extrabold text-white">{allRegisteredCount}</p>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              {allRegisteredCount === 1 ? 'Registered Student' : 'Registered Students'}
            </p>
          </div>

          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60">
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400">{completedSessionsCount}</p>
            <p className="text-xs text-slate-400 mt-1 font-medium">Exchanges Completed</p>
          </div>

          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60">
            <p className="text-2xl sm:text-3xl font-extrabold text-indigo-400">{totalSessionHours} hrs</p>
            <p className="text-xs text-slate-400 mt-1 font-medium">Peer Learning Logged</p>
          </div>

          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60">
            <p className="text-2xl sm:text-3xl font-extrabold text-amber-400">100%</p>
            <p className="text-xs text-slate-400 mt-1 font-medium">Free & Peer Supported</p>
          </div>
        </div>
      </div>

      {/* 6. Featured Peer Partners Preview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Featured Peers Ready to Swap</h2>
            <p className="text-xs text-slate-500">Tap a student card to see their full profile and offer an exchange</p>
          </div>
          <button
            onClick={() => onNavigate('discover')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
          >
            <span>See all {(students || []).length} students</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className={`grid ${isIPhoneMode ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'} gap-4`}>
          {(students || []).length === 0 ? (
            <div className="col-span-full bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-2">
              <p className="font-bold text-slate-800 text-sm">Waiting for classmates to join</p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Share the SkillSwap app link with another student. Once they sign in with Google, their profile appears here live for requests and chat!
              </p>
            </div>
          ) : (
            (students || []).slice(0, 6).map((student) => (
            <div
              key={student.id}
              onClick={() => onOpenStudentProfile(student)}
              className="p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={student.avatar}
                    alt={student.name}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-50 bg-slate-100"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                      {student.name}
                    </h4>
                    {student.rollNumber && (
                      <p className="text-[11px] font-mono font-bold text-indigo-700">
                        {student.rollNumber}
                      </p>
                    )}
                    <p className="text-xs text-slate-500 truncate">{student.college}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-block text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                      ⭐ {student.rating}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div>
                    <span className="font-semibold text-slate-700">Teaches: </span>
                    <span className="text-indigo-700 font-medium">
                      {(student.teachSkills || []).join(', ')}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Wants to learn: </span>
                    <span className="text-slate-600">
                      {(student.learnSkills || []).join(', ')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">{student.sessionsHelped} swaps</span>
                <span className="font-bold text-indigo-600 group-hover:underline flex items-center gap-1">
                  View Profile <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          )))}
        </div>
      </div>

      {/* Mobile App & Google Play Store Modal */}
      <MobileAppInstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
      />
    </div>
  );
};
