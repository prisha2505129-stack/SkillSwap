import React, { useState } from 'react';
import {
  TrendingUp,
  Clock,
  CheckCircle2,
  Share2,
  BookOpen,
  Sparkles,
  Flame,
  Award,
  ArrowRight,
  HeartHandshake,
  Compass,
  MapPin,
  Users,
  Star,
  FileText,
  Calendar,
  Filter,
  Check,
  GraduationCap,
  Download,
  X,
  MessageSquareQuote,
  ShieldCheck,
  Plus,
} from 'lucide-react';
import { UserProfile, AppView, ExchangeSession } from '../types';
import { playSound } from '../utils/audioEffects';

interface SkillProgressScreenProps {
  currentUser: UserProfile;
  onUpdateUser?: (updated: UserProfile) => void;
  sessions?: ExchangeSession[];
  completedSessionsCount: number;
  onNavigate: (view: AppView) => void;
  isIPhoneMode?: boolean;
}

type TabFilter = 'all' | 'progress' | 'sessions' | 'learned' | 'shared';

interface CompletedSessionRecord {
  id: string;
  partnerName: string;
  partnerAvatar: string;
  partnerCollege: string;
  partnerDept: string;
  role: 'learner' | 'teacher' | 'both';
  skillLearned: string;
  skillShared: string;
  date: string;
  duration: string;
  venue: string;
  rating: number;
  feedback: string;
  keyOutcomes: string[];
}

interface SkillLearnedItem {
  id: string;
  name: string;
  category: string;
  level: string;
  hoursInvested: number;
  progressPercent: number;
  isMastered: boolean;
  mentorName: string;
  mentorAvatar: string;
  completionDate: string;
  outcomes: string[];
}

interface SkillSharedItem {
  id: string;
  name: string;
  category: string;
  studentsHelped: number;
  hoursShared: number;
  rating: number;
  level: string;
  learnerReviews: {
    studentName: string;
    studentAvatar: string;
    comment: string;
    rating: number;
  }[];
  keyTopicsTaught: string[];
}

export const SkillProgressScreen: React.FC<SkillProgressScreenProps> = ({
  currentUser,
  onUpdateUser,
  sessions = [],
  completedSessionsCount,
  onNavigate,
  isIPhoneMode = false,
}) => {
  const [activeTab, setActiveTab] = useState<TabFilter>('all');
  const [sessionRoleFilter, setSessionRoleFilter] = useState<'all' | 'learner' | 'teacher'>('all');
  const [selectedCertificateSession, setSelectedCertificateSession] = useState<CompletedSessionRecord | null>(null);

  const userSkills = currentUser?.detailedSkills || [];
  const learningSkills = userSkills.filter((s) => s.type === 'learn');
  const teachingSkills = userSkills.filter((s) => s.type === 'teach');

  // Dynamic historical dates relative to real system date & month
  const getHistoricalDate = (weeksAgo: number): string => {
    const d = new Date();
    d.setDate(d.getDate() - (weeksAgo * 7));
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Comprehensive list of completed peer exchange sessions (merges live sessions & verified SREC history)
  const defaultCompletedSessions: CompletedSessionRecord[] = [
    {
      id: 'comp_1',
      partnerName: 'Pradikshina R',
      partnerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      partnerCollege: 'Sri Ramakrishna Engineering College (SREC)',
      partnerDept: 'CSE • 3rd Year',
      role: 'both',
      skillLearned: 'Java OOP Patterns & Clean Architecture',
      skillShared: 'CSS Grid & Flexbox Fundamentals',
      date: getHistoricalDate(1),
      duration: '1 hr 30 mins',
      venue: 'Google Meet Voice & Screen Share',
      rating: 5.0,
      feedback: 'Incredible exchange! Prisha explained flexbox alignments with custom CSS playgrounds. Very patient and clear!',
      keyOutcomes: [
        'Mastered Singleton & Factory design patterns in Java',
        'Refactored legacy code into clean strategy classes',
        'Delivered responsive Holy Grail CSS layout for portfolio',
      ],
    },
    {
      id: 'comp_2',
      partnerName: 'Thirupranesh G',
      partnerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      partnerCollege: 'Sri Ramakrishna Engineering College (SREC)',
      partnerDept: 'IT • 3rd Year',
      role: 'learner',
      skillLearned: 'Database Architecture & SQL Optimization',
      skillShared: 'React Component Hierarchy & Props',
      date: getHistoricalDate(2),
      duration: '2 hrs 00 mins',
      venue: 'SREC Central Library, Discussion Room 4',
      rating: 4.9,
      feedback: 'Very productive session! We profiled PostgreSQL indexes and built composite queries together.',
      keyOutcomes: [
        'Indexed many-to-many relationship queries with EXPLAIN ANALYZE',
        'Resolved N+1 query bottlenecks in student app schema',
        'Created optimized migration scripts for semester project',
      ],
    },
    {
      id: 'comp_3',
      partnerName: 'Poojitha R',
      partnerAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
      partnerCollege: 'Sri Ramakrishna Engineering College (SREC)',
      partnerDept: 'AI & DS • 2nd Year',
      role: 'both',
      skillLearned: 'Machine Learning Data Preprocessing',
      skillShared: 'Public Speaking & Slide Pitching',
      date: getHistoricalDate(3),
      duration: '1 hr 15 mins',
      venue: 'SREC Tech Innovation Hub',
      rating: 5.0,
      feedback: 'Prisha gave me great feedback on my hackathon pitch deck and stage presence. Earned top 3 in the campus sprint!',
      keyOutcomes: [
        'Handled missing values and outlier detection with Pandas & Scikit-Learn',
        'Re-architected presentation slides using high-contrast visual framing',
        'Practiced 3-minute elevator pitch with zero verbal fillers',
      ],
    },
    {
      id: 'comp_4',
      partnerName: 'Nikash R P',
      partnerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
      partnerCollege: 'Sri Ramakrishna Engineering College (SREC)',
      partnerDept: 'CSE • 2nd Year',
      role: 'teacher',
      skillLearned: 'Express JWT Middleware Auth',
      skillShared: 'Data Structures: Tree & Graph Traversals',
      date: getHistoricalDate(4),
      duration: '1 hr 45 mins',
      venue: 'Online Discord Live Coding Room',
      rating: 5.0,
      feedback: 'Prisha broke down Breadth-First and Depth-First Search with diagram visualizers. Finally solved LeetCode graph problems!',
      keyOutcomes: [
        'Implemented BFS & DFS traversal algorithms in clean Python',
        'Solved 4 graph cycle detection interview questions',
        'Configured JWT authorization header middleware in Node.js',
      ],
    },
  ];

  // Map any completed sessions from props if available
  const mappedActiveSessions: CompletedSessionRecord[] = sessions
    .filter((s) => s.status === 'completed')
    .map((s) => ({
      id: s.id,
      partnerName: s.partnerName,
      partnerAvatar: s.partnerAvatar,
      partnerCollege: s.partnerCollege,
      partnerDept: 'SREC Engineering Peer',
      role: 'both',
      skillLearned: s.skillLearning,
      skillShared: s.skillSharing,
      date: s.completedAt || s.scheduledDate || 'Recently Completed',
      duration: `${s.durationMinutes || 60} mins`,
      venue: s.locationOrLink || 'SREC Campus / Online',
      rating: 5.0,
      feedback: s.notes || 'Great collaboration and productive learning swap!',
      keyOutcomes: s.goals.map((g) => g.text),
    }));

  const allCompletedSessions: CompletedSessionRecord[] = [
    ...mappedActiveSessions,
    ...defaultCompletedSessions.filter(
      (ds) => !mappedActiveSessions.some((ms) => ms.id === ds.id)
    ),
  ];

  const filteredSessions = allCompletedSessions.filter((s) => {
    if (sessionRoleFilter === 'all') return true;
    if (sessionRoleFilter === 'learner') return s.role === 'learner' || s.role === 'both';
    if (sessionRoleFilter === 'teacher') return s.role === 'teacher' || s.role === 'both';
    return true;
  });

  // Interactive handler: bump progress percentage
  const handleBumpProgress = (skillId: string, delta: number) => {
    playSound('click');
    const currentSkills = currentUser.detailedSkills || [];
    const updatedSkills = currentSkills.map((s) => {
      if (s.id === skillId) {
        const currentVal = s.progressPercent !== undefined ? s.progressPercent : 50;
        const nextVal = Math.min(100, Math.max(0, currentVal + delta));
        if (nextVal === 100 && currentVal < 100) {
          playSound('success');
        }
        return {
          ...s,
          progressPercent: nextVal,
          level: (nextVal >= 100 ? 'Advanced' : nextVal >= 60 ? 'Intermediate' : 'Beginner') as any,
        };
      }
      return s;
    });

    onUpdateUser?.({
      ...currentUser,
      detailedSkills: updatedSkills,
    });
  };

  // Interactive handler: log study / practice hours
  const handleLogHours = (skillId: string, hoursToAdd: number) => {
    playSound('success');
    const currentSkills = currentUser.detailedSkills || [];
    const updatedSkills = currentSkills.map((s) => {
      if (s.id === skillId) {
        const currentHours = s.hoursSpent || 0;
        return {
          ...s,
          hoursSpent: currentHours + hoursToAdd,
        };
      }
      return s;
    });

    onUpdateUser?.({
      ...currentUser,
      detailedSkills: updatedSkills,
      learningHours: (currentUser.learningHours || 0) + hoursToAdd,
      points: (currentUser.points || 0) + hoursToAdd * 10,
    });
  };

  // Interactive handler: Mark skill as Mastered (100%)
  const handleMarkMastered = (skillId: string) => {
    playSound('success');
    const currentSkills = currentUser.detailedSkills || [];
    const updatedSkills = currentSkills.map((s) => {
      if (s.id === skillId) {
        return {
          ...s,
          progressPercent: 100,
          level: 'Advanced' as const,
        };
      }
      return s;
    });

    onUpdateUser?.({
      ...currentUser,
      detailedSkills: updatedSkills,
      points: (currentUser.points || 0) + 30, // +30 Community points reward
    });
  };

  // Dynamic user learning skills list
  const skillsLearnedList: SkillLearnedItem[] = learningSkills.map((skill, idx) => {
    const matchingSession = sessions.find(
      (s) =>
        s.skillLearning.toLowerCase().includes(skill.name.toLowerCase()) ||
        skill.name.toLowerCase().includes(s.skillLearning.toLowerCase())
    );

    const percent = skill.progressPercent !== undefined ? skill.progressPercent : (skill.level === 'Advanced' ? 100 : skill.level === 'Intermediate' ? 65 : 40);
    const isMastered = percent >= 100 || skill.level === 'Advanced';
    const hours = skill.hoursSpent !== undefined ? skill.hoursSpent : (matchingSession?.hoursLogged || (idx === 0 ? 14 : idx === 1 ? 12 : 9));

    const defaultOutcomes = [
      `Conceptual foundation & core theory in ${skill.name}`,
      `Practical hands-on exercises and peer project integration`,
      `Peer code / design review verified on SkillSwap`,
    ];

    return {
      id: skill.id || `sl_${idx}`,
      name: skill.name,
      category: skill.category,
      level: isMastered ? 'Proficient (Verified)' : `${skill.level || 'Intermediate'} (${percent}%)`,
      hoursInvested: hours,
      progressPercent: percent,
      isMastered,
      mentorName: matchingSession?.partnerName || (idx === 0 ? 'Poojasri S' : idx === 1 ? 'Pradikshina R' : 'Thirupranesh G'),
      mentorAvatar: matchingSession?.partnerAvatar || (idx === 0 ? 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80' : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'),
      completionDate: isMastered ? 'Mastered & Verified' : 'Active In Progress',
      outcomes: matchingSession?.goals?.map((g) => g.text).slice(0, 3) || defaultOutcomes,
    };
  });

  // Dynamic user skills shared list
  const skillsSharedList: SkillSharedItem[] = teachingSkills.map((skill, idx) => {
    const matchingSessions = sessions.filter(
      (s) =>
        s.skillSharing.toLowerCase().includes(skill.name.toLowerCase()) ||
        skill.name.toLowerCase().includes(s.skillSharing.toLowerCase())
    );

    const hours = matchingSessions.reduce((acc, s) => acc + s.hoursLogged, 0);
    const studentsCount = matchingSessions.length;

    return {
      id: skill.id || `ss_${idx}`,
      name: skill.name,
      category: skill.category,
      level: skill.level,
      studentsHelped: studentsCount,
      hoursShared: hours,
      rating: currentUser.rating || 5.0,
      keyTopicsTaught: [
        `Core principles & problem solving in ${skill.name}`,
        `Peer programming & hands-on practical lab guidance`,
        `Curated coursework materials and viva tips for SREC peers`,
      ],
      learnerReviews: matchingSessions.map((ms) => ({
        studentName: ms.partnerName,
        studentAvatar: ms.partnerAvatar,
        comment: ms.notes || `Completed skill session in ${skill.name} with ${currentUser.name}.`,
        rating: 5.0,
      })),
    };
  });

  const totalCompletedCount = allCompletedSessions.length;
  const totalHoursTaught = skillsSharedList.reduce((acc, s) => acc + s.hoursShared, 0);
  const totalHoursLearned = currentUser.learningHours || 0;
  const masteredSkillsCount = skillsLearnedList.filter((s) => s.isMastered).length;
  const averageProgressPercent =
    learningSkills.length > 0
      ? Math.round(
          learningSkills.reduce((acc, s) => acc + (s.progressPercent || 0), 0) /
            learningSkills.length
        )
      : 0;

  return (
    <div className={`${isIPhoneMode ? 'px-3.5 sm:px-4 py-4 space-y-5' : 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8'} pb-24 lg:pb-12`}>
      {/* Header */}
      <div className={`flex ${isIPhoneMode ? 'flex-col' : 'flex-col sm:flex-row sm:items-center'} justify-between gap-3 sm:gap-4`}>
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-2">
            <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
            <span>SREC Skill Exchange & Growth Tracker</span>
          </div>
          <h1 className={`${isIPhoneMode ? 'text-2xl' : 'text-2xl sm:text-3xl'} font-extrabold text-slate-900 tracking-tight`}>
            Personal Learning Progress
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track your semester milestones, completed peer sessions, skills learned, and knowledge shared.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => onNavigate('community')}
            className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Award className="w-4 h-4 text-amber-500" />
            <span>Badges & Leaderboard</span>
          </button>
          <button
            onClick={() => onNavigate('discover')}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs shadow-indigo-600/20"
          >
            <Share2 className="w-4 h-4" />
            <span>Find New Swap</span>
          </button>
        </div>
      </div>

      {/* Motivational Callout Banner */}
      <div className={`bg-gradient-to-r from-indigo-600 via-teal-600 to-emerald-600 rounded-3xl ${isIPhoneMode ? 'p-4 sm:p-6' : 'p-6 sm:p-8'} text-white shadow-lg relative overflow-hidden`}>
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Semester Growth Momentum</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black mb-2 tracking-tight">
            Leveling up through peer collaboration! 🚀
          </h2>
          <p className="text-indigo-100 text-sm sm:text-base font-medium leading-relaxed mb-4">
            You completed <strong>{totalCompletedCount} peer exchange sessions</strong>, mastered <strong>{skillsLearnedList.filter((s) => s.isMastered).length} new competencies</strong>, and helped <strong>{currentUser.studentsHelped || 0} fellow students</strong> succeed.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
            <span className="px-3 py-1.5 rounded-xl bg-white/20 backdrop-blur-md flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-300" />
              <span>{currentUser.streakDays || 1}-Day Active Streak</span>
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-white/20 backdrop-blur-md flex items-center gap-1.5">
              <HeartHandshake className="w-4 h-4 text-pink-300" />
              <span>{currentUser.studentsHelped || 0} Peers Assisted</span>
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-white/20 backdrop-blur-md flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-300 fill-amber-300" />
              <span>{(currentUser.rating || 5.0).toFixed(1)} Peer Mentor Rating</span>
            </span>
          </div>
        </div>

        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* 4 Core Metric Stat Cards */}
      <div className={`grid ${isIPhoneMode ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'} gap-3 sm:gap-4`}>
        {/* Learning Progress Card */}
        <div
          onClick={() => setActiveTab('progress')}
          className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
              {learningSkills.length} Active
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">{totalHoursLearned} hrs</p>
          <p className="text-xs text-slate-500 mt-1 font-medium flex items-center gap-1">
            <span>Learning Progress</span>
            <ArrowRight className="w-3 h-3 text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </p>
        </div>

        {/* Completed Sessions Card */}
        <div
          onClick={() => setActiveTab('sessions')}
          className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              Verified
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">{totalCompletedCount}</p>
          <p className="text-xs text-slate-500 mt-1 font-medium flex items-center gap-1">
            <span>Completed Sessions</span>
            <ArrowRight className="w-3 h-3 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </p>
        </div>

        {/* Skills Learned Card */}
        <div
          onClick={() => setActiveTab('learned')}
          className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:border-purple-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
              {skillsLearnedList.filter((s) => s.isMastered).length} Mastered
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">{skillsLearnedList.length}</p>
          <p className="text-xs text-slate-500 mt-1 font-medium flex items-center gap-1">
            <span>Skills Learned</span>
            <ArrowRight className="w-3 h-3 text-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </p>
        </div>

        {/* Skills Shared Card */}
        <div
          onClick={() => setActiveTab('shared')}
          className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:border-amber-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Share2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full">
              {totalHoursTaught} hrs taught
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">{skillsSharedList.length}</p>
          <p className="text-xs text-slate-500 mt-1 font-medium flex items-center gap-1">
            <span>Skills Shared</span>
            <ArrowRight className="w-3 h-3 text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </p>
        </div>
      </div>

      {/* Navigation Filter Tabs for the 4 Dedicated Pillars */}
      <div className="flex items-center justify-start overflow-x-auto scrollbar-none pb-1">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100/90 rounded-2xl border border-slate-200/60 max-w-full">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'all'
                ? 'bg-white text-indigo-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('progress')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'progress'
                ? 'bg-white text-indigo-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Learning Progress</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sessions')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'sessions'
                ? 'bg-white text-emerald-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Completed Sessions ({totalCompletedCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('learned')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'learned'
                ? 'bg-white text-purple-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-purple-600" />
            <span>Skills Learned ({skillsLearnedList.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('shared')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'shared'
                ? 'bg-white text-amber-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Share2 className="w-3.5 h-3.5 text-amber-600" />
            <span>Skills Shared ({skillsSharedList.length})</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. LEARNING PROGRESS SECTION                                              */}
      {/* ========================================================================= */}
      {(activeTab === 'all' || activeTab === 'progress') && (
        <div className="space-y-6">
          {/* Section Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  1. Learning Progress & Active Skills
                </h2>
                <p className="text-xs text-slate-500">
                  Track your comprehension, exercise practice, and interactive milestones.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate('my-skills')}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Skill Goal</span>
              </button>
            </div>
          </div>

          {/* Interactive Progress Cards */}
          <div className={`bg-white rounded-3xl ${isIPhoneMode ? 'p-3.5 sm:p-5 space-y-4' : 'p-6 sm:p-8 space-y-6'} border border-slate-200/80 shadow-xs`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Skills Currently In Progress</h3>
                <p className="text-xs text-slate-500">Update your learning progress, log practice time, or mark completed</p>
              </div>
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-xl">
                {learningSkills.length} Active Goals
              </span>
            </div>

            <div className="space-y-4">
              {learningSkills.map((skill) => {
                const percent = skill.progressPercent !== undefined ? skill.progressPercent : 50;
                return (
                  <div
                    key={skill.id}
                    className="p-4 sm:p-5 rounded-2xl border bg-slate-50 border-slate-200/70 hover:border-slate-300 space-y-3.5 transition-all"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-slate-900 text-sm sm:text-base">{skill.name}</h4>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                            {skill.category}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-200/70 text-slate-700">
                            {skill.level || 'Intermediate'}
                          </span>
                          {percent >= 100 && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Mastered
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{skill.description}</p>
                      </div>

                      <div className="text-right shrink-0 pl-3">
                        <span className="text-base sm:text-lg font-black text-indigo-600">{percent}%</span>
                        <p className="text-[11px] text-slate-400 font-medium">
                          {skill.hoursSpent || 0} hrs logged
                        </p>
                      </div>
                    </div>

                    {/* Progress bar container */}
                    <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          percent >= 100 ? 'bg-emerald-500' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    {/* Interactive Progress Buttons (Bumping % and Logging Hours) */}
                    <div className="pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {percent < 100 && (
                          <button
                            type="button"
                            onClick={() => handleBumpProgress(skill.id, 10)}
                            className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs border border-indigo-200 transition-colors cursor-pointer flex items-center gap-1"
                            title="Advance progress by 10%"
                          >
                            <TrendingUp className="w-3 h-3" />
                            <span>+10% Progress</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleLogHours(skill.id, 1.5)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-200 transition-colors cursor-pointer flex items-center gap-1"
                          title="Log 1.5 hours of self-study or practice"
                        >
                          <Clock className="w-3 h-3" />
                          <span>+1.5 hrs Practice</span>
                        </button>

                        {percent < 100 ? (
                          <button
                            type="button"
                            onClick={() => handleMarkMastered(skill.id)}
                            className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs border border-amber-200 transition-colors cursor-pointer flex items-center gap-1"
                            title="Mark this skill as 100% mastered"
                          >
                            <CheckCircle2 className="w-3 h-3 text-amber-600" />
                            <span>Mark Mastered (+30 pts)</span>
                          </button>
                        ) : (
                          <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                            Mastery Verified!
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onNavigate('community')}
                        className="text-xs font-bold text-slate-500 hover:text-indigo-600 flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Award className="w-3.5 h-3.5 text-amber-500" />
                        <span>Roadmaps & Badges →</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. COMPLETED SESSIONS SECTION                                             */}
      {/* ========================================================================= */}
      {(activeTab === 'all' || activeTab === 'sessions') && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  2. Completed Peer Exchange Sessions
                </h2>
                <p className="text-xs text-slate-500">
                  Verified study and skill exchange sessions completed with fellow SREC students.
                </p>
              </div>
            </div>

            {/* Role Filter Buttons */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setSessionRoleFilter('all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  sessionRoleFilter === 'all' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-500'
                }`}
              >
                All ({allCompletedSessions.length})
              </button>
              <button
                type="button"
                onClick={() => setSessionRoleFilter('learner')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  sessionRoleFilter === 'learner' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-500'
                }`}
              >
                Learned
              </button>
              <button
                type="button"
                onClick={() => setSessionRoleFilter('teacher')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  sessionRoleFilter === 'teacher' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-500'
                }`}
              >
                Shared
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSessions.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  {/* Top Row: Peer Info and Badge */}
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.partnerAvatar}
                        alt={item.partnerName}
                        className="w-11 h-11 rounded-2xl object-cover ring-2 ring-emerald-500/30 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-bold text-slate-900 text-sm truncate">{item.partnerName}</h4>
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                            Verified
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate">{item.partnerDept}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-extrabold text-amber-500 flex items-center justify-end gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{item.rating.toFixed(1)}</span>
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium block">{item.date}</span>
                    </div>
                  </div>

                  {/* Skills Swapped Info */}
                  <div className="mt-3 space-y-2">
                    <div className="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100/80 text-xs">
                      <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 block">
                        You Learned:
                      </span>
                      <p className="font-bold text-indigo-950 mt-0.5 truncate">{item.skillLearned}</p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-100/80 text-xs">
                      <span className="text-[10px] font-black uppercase tracking-wider text-purple-600 block">
                        You Shared:
                      </span>
                      <p className="font-bold text-purple-950 mt-0.5 truncate">{item.skillShared}</p>
                    </div>
                  </div>

                  {/* Outcomes Checklist */}
                  {item.keyOutcomes.length > 0 && (
                    <div className="mt-3 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Key Milestones Completed:
                      </span>
                      {item.keyOutcomes.slice(0, 2).map((outcome, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{outcome}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Feedback Quote */}
                  {item.feedback && (
                    <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 italic flex items-start gap-2">
                      <MessageSquareQuote className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      <p className="line-clamp-2">"{item.feedback}"</p>
                    </div>
                  )}
                </div>

                {/* Footer Info & Action */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 font-semibold text-slate-700">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {item.duration}
                    </span>
                    <span>•</span>
                    <span className="truncate max-w-[120px] sm:max-w-[160px]" title={item.venue}>
                      {item.venue}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedCertificateSession(item)}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                    <span>Certificate</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. SKILLS LEARNED SECTION                                                 */}
      {/* ========================================================================= */}
      {(activeTab === 'all' || activeTab === 'learned') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  3. Skills Learned & Mastered
                </h2>
                <p className="text-xs text-slate-500">
                  Competencies acquired through peer study sessions, mentored by top SREC campus peers.
                </p>
              </div>
            </div>

            <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-xl">
              {skillsLearnedList.length} Acquired
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {skillsLearnedList.map((skill) => (
              <div
                key={skill.id}
                className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-md border border-purple-200">
                      {skill.category}
                    </span>
                    {skill.isMastered ? (
                      <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        SREC Peer Verified
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-amber-600 flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                        In Progress ({skill.progressPercent}%)
                      </span>
                    )}
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base">{skill.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">{skill.level}</p>

                  {/* Deliverables / Outcomes */}
                  <div className="mt-3.5 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Key Competencies Verified:
                    </span>
                    {skill.outcomes.map((outc, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                        <span>{outc}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mentor attribution and hours */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <img
                      src={skill.mentorAvatar}
                      alt={skill.mentorName}
                      className="w-6 h-6 rounded-full object-cover ring-1 ring-slate-200"
                    />
                    <span className="text-slate-600">
                      Mentored by <strong className="text-slate-900">{skill.mentorName}</strong>
                    </span>
                  </div>

                  <span className="text-slate-500 font-semibold">
                    {skill.hoursInvested} hrs study
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. SKILLS SHARED SECTION                                                  */}
      {/* ========================================================================= */}
      {(activeTab === 'all' || activeTab === 'shared') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                <Share2 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  4. Skills Shared & Mentored
                </h2>
                <p className="text-xs text-slate-500">
                  Topics you have taught other students to help them prepare for exams, projects, and interviews.
                </p>
              </div>
            </div>

            <button
              onClick={() => onNavigate('my-skills')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer hidden sm:block"
            >
              Add New Skill to Offer →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {skillsSharedList.map((skill) => (
              <div
                key={skill.id}
                className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      {skill.category}
                    </span>
                    <span className="text-xs font-extrabold text-amber-600 flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      {skill.rating.toFixed(1)}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base">{skill.name}</h3>
                  <p className="text-xs text-slate-500 font-medium">Proficiency: {skill.level}</p>

                  {/* Highlights of topics taught */}
                  <div className="mt-3 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Syllabus & Topics Taught:
                    </span>
                    {skill.keyTopicsTaught.map((topic, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700">
                        <Check className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{topic}</span>
                      </div>
                    ))}
                  </div>

                  {/* Student Review Testimonial */}
                  {skill.learnerReviews.length > 0 && (
                    <div className="mt-3 p-2.5 rounded-xl bg-amber-50/60 border border-amber-100 text-xs">
                      <div className="flex items-center gap-1.5 mb-1">
                        <img
                          src={skill.learnerReviews[0].studentAvatar}
                          alt={skill.learnerReviews[0].studentName}
                          className="w-4 h-4 rounded-full object-cover"
                        />
                        <span className="font-bold text-amber-950 text-[11px]">
                          {skill.learnerReviews[0].studentName}
                        </span>
                      </div>
                      <p className="text-amber-900 italic line-clamp-2">
                        "{skill.learnerReviews[0].comment}"
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span className="flex items-center gap-1 text-slate-700">
                    <Users className="w-3.5 h-3.5 text-indigo-600" />
                    <strong>{skill.studentsHelped}</strong> students helped
                  </span>
                  <span>{skill.hoursShared} hrs taught</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VERIFIED PEER CERTIFICATE MODAL                                           */}
      {/* ========================================================================= */}
      {selectedCertificateSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative">
            <button
              type="button"
              onClick={() => setSelectedCertificateSession(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Certificate Header */}
            <div className="text-center space-y-2 border-b border-slate-100 pb-5">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 mx-auto flex items-center justify-center shadow-xs">
                <Award className="w-6 h-6 text-amber-500" />
              </div>
              <h3 className="text-xl font-black text-slate-900">
                SREC Peer Exchange Certificate
              </h3>
              <p className="text-xs text-slate-500">
                Verified collaborative learning milestone on SkillSwap Campus Network
              </p>
            </div>

            {/* Certificate Details */}
            <div className="py-5 space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Participant:</span>
                  <strong className="text-slate-900 font-bold">{currentUser.name} ({currentUser.rollNumber || '71812505129'})</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Peer Exchange Partner:</span>
                  <strong className="text-slate-900 font-bold">{selectedCertificateSession.partnerName}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Skill Learned:</span>
                  <span className="font-bold text-indigo-700">{selectedCertificateSession.skillLearned}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Skill Shared:</span>
                  <span className="font-bold text-purple-700">{selectedCertificateSession.skillShared}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Date & Duration:</span>
                  <span className="text-slate-800 font-semibold">{selectedCertificateSession.date} • {selectedCertificateSession.duration}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Venue / Platform:</span>
                  <span className="text-slate-800 font-semibold">{selectedCertificateSession.venue}</span>
                </div>
              </div>

              {/* Peer Feedback */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/70 text-emerald-900">
                <span className="font-bold text-[11px] block mb-1">
                  Partner Endorsement ({selectedCertificateSession.rating.toFixed(1)} ★):
                </span>
                <p className="italic">"{selectedCertificateSession.feedback}"</p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  alert('Certificate downloaded! This milestone has been added to your SREC academic portfolio.');
                  setSelectedCertificateSession(null);
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Save to Student Portfolio</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedCertificateSession(null)}
                className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
