import React, { useState, useMemo } from 'react';
import {
  Repeat,
  Calendar,
  Clock,
  Video,
  Users,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ExternalLink,
  CalendarDays,
  ListFilter,
  Copy,
  Check,
  Code,
} from 'lucide-react';
import { ExchangeSession, AppView, UserProfile } from '../types';
import { ExchangesCalendarView } from './ExchangesCalendarView';
import { playSound } from '../utils/audioEffects';
import { isUserInSession, getSessionPartnerDetails } from '../utils/userFilter';
import { resolveGoogleMeetUrl } from '../utils/googleMeetUtils';

interface MyExchangesScreenProps {
  sessions: ExchangeSession[];
  currentUser?: UserProfile;
  onOpenSession: (session: ExchangeSession) => void;
  onNavigate: (view: AppView) => void;
  onJoinAsPartner?: (session: ExchangeSession) => void;
  isIPhoneMode?: boolean;
}

export const MyExchangesScreen: React.FC<MyExchangesScreenProps> = ({
  sessions,
  currentUser,
  onOpenSession,
  onNavigate,
  onJoinAsPartner,
  isIPhoneMode = false,
}) => {
  const [viewMode, setViewMode] = useState<'calendar' | 'cards'>('calendar');
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'pending' | 'completed'>('active');
  const [copiedSessionId, setCopiedSessionId] = useState<string | null>(null);

  // Filter sessions that belong specifically to the current logged-in user
  const userSessions = useMemo(() => {
    if (!currentUser) return sessions || [];
    return (sessions || []).filter((s) => isUserInSession(s, currentUser));
  }, [sessions, currentUser]);

  const safeSessions = userSessions;

  const filteredSessions = userSessions.filter((sess) => {
    if (activeTab === 'all') return true;
    return sess.status === activeTab;
  });

  const getStatusBadge = (status: ExchangeSession['status']) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Active Session
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Completed
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5" />
            Awaiting Match
          </span>
        );
    }
  };

  const getFormatIcon = (method: ExchangeSession['method']) => {
    switch (method) {
      case 'Online':
        return <Video className="w-3.5 h-3.5 text-blue-600" />;
      case 'In person':
        return <Users className="w-3.5 h-3.5 text-purple-600" />;
      case 'Chat':
        return <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />;
    }
  };

  return (
    <div className={`${isIPhoneMode ? 'px-3.5 sm:px-4 py-4 space-y-5' : 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6'} pb-24 lg:pb-12`}>
      {/* Header */}
      <div className={`flex ${isIPhoneMode ? 'flex-col' : 'flex-col sm:flex-row sm:items-center'} justify-between gap-3 sm:gap-4`}>
        <div>
          <h1 className={`${isIPhoneMode ? 'text-2xl' : 'text-2xl sm:text-3xl'} font-extrabold text-slate-900 tracking-tight`}>
            My Skill Exchanges
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track active 1:1 learning partnerships, visual calendar commitments, and upcoming sessions.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => onNavigate('discover')}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-md shadow-indigo-200 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Find New Partner</span>
          </button>
        </div>
      </div>

      {/* Primary View Switcher: Weekly Calendar vs Exchange Cards */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              playSound('click');
              setViewMode('calendar');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              viewMode === 'calendar'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            <span>Weekly Calendar View</span>
          </button>

          <button
            onClick={() => {
              playSound('click');
              setViewMode('cards');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              viewMode === 'cards'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Repeat className="w-4 h-4" />
            <span>All Exchanges List</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                viewMode === 'cards'
                  ? 'bg-indigo-700 text-indigo-100'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {safeSessions.length}
            </span>
          </button>
        </div>

        {/* Secondary hint when in Cards mode */}
        {viewMode === 'cards' && (
          <button
            onClick={() => {
              playSound('click');
              setViewMode('calendar');
            }}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors self-start sm:self-auto cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>View Weekly Commitment</span>
          </button>
        )}
      </div>

      {/* =================================================================== */}
      {/* 1. CALENDAR VIEW MODE                                               */}
      {/* =================================================================== */}
      {viewMode === 'calendar' ? (
        <ExchangesCalendarView
          sessions={safeSessions}
          currentUser={currentUser}
          onOpenSession={onOpenSession}
          onNavigate={onNavigate}
          isIPhoneMode={isIPhoneMode}
        />
      ) : (
        /* =================================================================== */
        /* 2. CARDS LIST VIEW MODE                                             */
        /* =================================================================== */
        <div className="space-y-6">
          {/* Tabs Filter Bar */}
          <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-xs max-w-md">
            <button
              onClick={() => setActiveTab('active')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'active'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Active ({safeSessions.filter((s) => s.status === 'active').length})
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'completed'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Completed ({safeSessions.filter((s) => s.status === 'completed').length})
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({safeSessions.length})
            </button>
          </div>

          {/* Exchanges List */}
          {filteredSessions.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 p-8">
              <Repeat className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No {activeTab} exchanges</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                {activeTab === 'active'
                  ? 'You do not have any active sessions right now. Browse discovery to connect with a peer student!'
                  : 'Completed sessions and achievements will be listed here once you wrap up peer exchanges.'}
              </p>
              <button
                onClick={() => onNavigate('discover')}
                className="mt-4 px-4 py-2 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-xl hover:bg-indigo-100 transition-colors cursor-pointer"
              >
                Explore Student Skills
              </button>
            </div>
          ) : (
            <div className={`grid ${isIPhoneMode ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-4 sm:gap-5`}>
              {filteredSessions.map((session) => {
                const partner = currentUser
                  ? getSessionPartnerDetails(session, currentUser)
                  : {
                      peerName: session.partnerName,
                      peerAvatar: session.partnerAvatar,
                      peerCollege: session.partnerCollege,
                      myLearningSkill: session.skillLearning,
                      myTeachingSkill: session.skillSharing,
                    };

                return (
                  <div
                    key={session.id}
                    className="bg-white rounded-3xl border border-slate-200/80 hover:border-indigo-300 hover:shadow-md transition-all p-6 flex flex-col justify-between"
                  >
                    <div>
                      {/* Top Status & Format Row */}
                      <div className="flex items-center justify-between gap-2 mb-4">
                        {getStatusBadge(session.status)}
                        <div className="flex items-center gap-1 text-xs text-slate-500 font-medium bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                          {getFormatIcon(session.method)}
                          <span>{session.method}</span>
                        </div>
                      </div>

                      {/* Partner Header */}
                      <div className="flex items-center gap-3.5 mb-5">
                        <img
                          src={partner.peerAvatar}
                          alt={partner.peerName}
                          className="w-13 h-13 rounded-2xl object-cover ring-2 ring-slate-100"
                        />
                        <div>
                          <h3 className="font-bold text-slate-900 text-base">
                            {partner.peerName}
                          </h3>
                          <p className="text-xs text-slate-500">{partner.peerCollege}</p>
                          <p className="text-[11px] text-slate-400 font-medium mt-0.5 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-indigo-500" />
                            <span>{session.scheduledDate}</span>
                          </p>
                        </div>
                      </div>

                      {/* Exchange Skill Details Box */}
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2.5 mb-5 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-slate-500 uppercase text-[10px] tracking-wider shrink-0 mt-0.5">
                            Learning:
                          </span>
                          <span className="font-bold text-indigo-700 text-right">
                            {partner.myLearningSkill}
                          </span>
                        </div>
                        <div className="border-t border-slate-200/60 pt-2 flex items-start justify-between gap-2">
                          <span className="font-semibold text-slate-500 uppercase text-[10px] tracking-wider shrink-0 mt-0.5">
                            Teaching in exchange:
                          </span>
                          <span className="font-bold text-slate-800 text-right">
                            {partner.myTeachingSkill}
                          </span>
                        </div>
                      </div>

                      {/* Progress Bar & Goals Summary */}
                      <div className="mb-4">
                        <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
                          <span className="text-slate-600">
                            {(session.goals || []).filter((g) => g.completed).length} of {(session.goals || []).length} Goals Completed
                          </span>
                          <span className="font-bold text-indigo-600">{session.progressPercent || 0}%</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                            style={{ width: `${session.progressPercent}%` }}
                          />
                        </div>
                      </div>

                      {/* Dedicated Google Meet Link Card */}
                      {(() => {
                        const meetUrl = resolveGoogleMeetUrl(session.locationOrLink, session.id);
                        const isCopied = copiedSessionId === session.id;
                        return (
                          <div className="p-3 rounded-2xl bg-[#202124] text-white border border-[#3c4043] space-y-2 mb-4 shadow-xs">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" fill="none">
                                  <path d="M42 14L32 21.5V14C32 12.3431 30.6569 11 29 11H9C7.34315 11 6 12.3431 6 14V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V26.5L42 34V14Z" fill="#00AC47"/>
                                  <path d="M32 21.5L42 14V34L32 26.5V21.5Z" fill="#00832D"/>
                                  <path d="M29 11H9C7.34315 11 6 12.3431 6 14V24H32V14C32 12.3431 30.6569 11 29 11Z" fill="#EA4335"/>
                                  <path d="M32 24H6V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V24Z" fill="#2684FC"/>
                                </svg>
                                <span className="text-[11px] font-bold text-white tracking-wide">
                                  Google Meet Link
                                </span>
                              </div>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                                Ready to Call
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 bg-[#303134] p-1.5 rounded-xl border border-[#3c4043]">
                              <span className="text-[11px] font-mono text-[#8ab4f8] px-2 truncate flex-1 select-all">
                                {meetUrl}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  playSound('click');
                                  navigator.clipboard.writeText(meetUrl);
                                  setCopiedSessionId(session.id);
                                  setTimeout(() => setCopiedSessionId(null), 2200);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#3c4043] hover:bg-[#4a4d52] text-xs font-bold text-white transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                                title="Copy Google Meet Link to Clipboard"
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                    <span className="text-emerald-300">Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Bottom Card Action */}
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                      <span className="text-xs text-slate-400 font-medium">
                        {session.hoursLogged} hours logged
                      </span>

                      <div className="flex items-center gap-2 flex-wrap">
                        <a
                          href={resolveGoogleMeetUrl(session.locationOrLink, session.id)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            playSound('meet-join');
                          }}
                          className="px-3.5 py-2 bg-[#1a73e8] hover:bg-[#1b66c9] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer no-underline"
                          title="Open official Google Meet call in real new tab (meet.google.com)"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Meet Call</span>
                        </a>

                        <button
                          onClick={() => {
                            playSound('click');
                            onOpenSession(session);
                          }}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                          title="Open Interactive Pair Code & Whiteboard Workspace"
                        >
                          <Code className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Workspace</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                </div>
              );
            })}
          </div>
          )}
        </div>
      )}
    </div>
  );
};
