import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Video,
  Users,
  MessageCircle,
  CheckCircle2,
  Sparkles,
  Save,
  Award,
  Plus,
  Trash2,
  ExternalLink,
  BookOpen,
  Monitor,
  Radio,
  Copy,
  Check,
} from 'lucide-react';
import { ExchangeSession, UserProfile } from '../types';
import { getFormatConfig } from '../data/learningFormats';
import {
  MapPin,
  Code,
  Rocket,
  Zap,
  Laptop,
  Target,
} from 'lucide-react';
import { GoogleMeetRoom } from './GoogleMeetRoom';
import { GoogleMeetConnectorModal } from './GoogleMeetConnectorModal';
import { SessionWhiteboardCard } from './SessionWhiteboardCard';
import { playSound } from '../utils/audioEffects';
import { getSessionPartnerDetails } from '../utils/userFilter';
import { openRealGoogleMeet, resolveGoogleMeetUrl } from '../utils/googleMeetUtils';

interface ExchangeSessionScreenProps {
  session: ExchangeSession;
  currentUser?: UserProfile | {
    name: string;
    avatar: string;
    college?: string;
    rollNumber?: string;
    id?: string;
    email?: string;
  };
  onBack: () => void;
  onUpdateSession: (updated: ExchangeSession) => void;
  onCompleteSession: (sessionId: string) => void;
  onEndExchange: (sessionId: string) => void;
}

export const ExchangeSessionScreen: React.FC<ExchangeSessionScreenProps> = ({
  session,
  currentUser,
  onBack,
  onUpdateSession,
  onCompleteSession,
  onEndExchange,
}) => {
  // Check if opened via direct meet link
  const [isMeetActive, setIsMeetActive] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('meet') === session.id;
    } catch (e) {
      return false;
    }
  });

  const partner = currentUser
    ? getSessionPartnerDetails(session, currentUser as UserProfile)
    : {
        peerName: session.partnerName,
        peerAvatar: session.partnerAvatar,
        peerCollege: session.partnerCollege,
        myLearningSkill: session.skillLearning,
        myTeachingSkill: session.skillSharing,
      };

  const [goals, setGoals] = useState(session?.goals || []);
  const [notes, setNotes] = useState(session?.notes || '');
  const [newGoalInput, setNewGoalInput] = useState('');
  const [isSavedToast, setIsSavedToast] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showMeetModal, setShowMeetModal] = useState(false);

  // If in active Google Meet call view
  if (isMeetActive) {
    return (
      <GoogleMeetRoom
        session={session}
        currentUser={currentUser}
        onBack={() => setIsMeetActive(false)}
        onUpdateSession={onUpdateSession}
        onCompleteSession={onCompleteSession}
      />
    );
  }

  // Toggle goal completion and recalculate progress percentage
  const handleToggleGoal = (goalId: string) => {
    const currentGoals = goals || [];
    const updated = currentGoals.map((g) => (g.id === goalId ? { ...g, completed: !g.completed } : g));
    setGoals(updated);
    const completedCount = updated.filter((g) => g.completed).length;
    const progress = updated.length > 0 ? Math.round((completedCount / updated.length) * 100) : 100;

    const updatedSession: ExchangeSession = {
      ...session,
      goals: updated,
      progressPercent: progress,
      notes,
    };
    onUpdateSession(updatedSession);
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalInput.trim()) return;
    const newGoal = {
      id: `g_${Date.now()}`,
      text: newGoalInput.trim(),
      completed: false,
    };
    const currentGoals = goals || [];
    const updated = [...currentGoals, newGoal];
    setGoals(updated);
    setNewGoalInput('');
    const completedCount = updated.filter((g) => g.completed).length;
    const progress = Math.round((completedCount / updated.length) * 100);

    onUpdateSession({
      ...session,
      goals: updated,
      progressPercent: progress,
      notes,
    });
  };

  const handleSaveNotes = () => {
    onUpdateSession({
      ...session,
      goals,
      notes,
    });
    setIsSavedToast(true);
    setTimeout(() => setIsSavedToast(false), 2000);
  };

  const handleMarkComplete = () => {
    setShowCelebration(true);
    onCompleteSession(session.id);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-24 lg:pb-12">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Exchanges</span>
        </button>

        <div className="flex items-center gap-2">
          {session.status === 'active' && (
            <button
              onClick={handleMarkComplete}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-200 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark Session Complete (+20 pts)</span>
            </button>
          )}

          <button
            onClick={() => onEndExchange(session.id)}
            className="px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl border border-red-200 transition-colors cursor-pointer"
          >
            End Exchange
          </button>
        </div>
      </div>

      {/* Celebration Modal / Banner */}
      {showCelebration && (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-xl animate-in zoom-in-95 duration-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-3xl">
              🎉
            </div>
            <div>
              <h3 className="text-lg font-bold">Session Completed Successfully!</h3>
              <p className="text-xs text-emerald-100">
                You and {session.partnerName} both earned +20 Community Points & 1.5 learning hours!
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowCelebration(false)}
            className="px-4 py-2 bg-white text-emerald-800 font-bold text-xs rounded-xl shadow-sm hover:bg-emerald-50 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Google Meet Launch Banner */}
      <div className="bg-[#202124] text-white rounded-3xl p-5 sm:p-6 border border-[#3c4043] shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#303134] flex items-center justify-center border border-[#3c4043] shrink-0">
            <svg className="w-7 h-7" viewBox="0 0 48 48" fill="none">
              <path d="M42 14L32 21.5V14C32 12.3431 30.6569 11 29 11H9C7.34315 11 6 12.3431 6 14V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V26.5L42 34V14Z" fill="#00AC47"/>
              <path d="M32 21.5L42 14V34L32 26.5V21.5Z" fill="#00832D"/>
              <path d="M29 11H9C7.34315 11 6 12.3431 6 14V24H32V14C32 12.3431 30.6569 11 29 11Z" fill="#EA4335"/>
              <path d="M32 24H6V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V24Z" fill="#2684FC"/>
              <path d="M32 24H22V37H29C30.6569 37 32 35.6569 32 34V24Z" fill="#0066DA"/>
              <path d="M6 24V34C6 35.6569 7.34315 37 9 37H16V24H6Z" fill="#00AC47"/>
              <path d="M22 11H9C7.34315 11 6 12.3431 6 14V17H32V14C32 12.3431 30.6569 11 29 11H22Z" fill="#FFBA00"/>
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">Google Meet Session Ready</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                Both Users Enabled
              </span>
            </div>
            <p className="text-xs text-[#9aa0a6] mt-0.5">
              Live camera, mic, screen share, Jamboard whiteboard, code sandbox & chat with {partner.peerName}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Direct Real Google Meet Launch Button */}
          <div className="flex items-center gap-1">
            <a
              href={resolveGoogleMeetUrl(session.locationOrLink, session.id)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                playSound('meet-join');
              }}
              className="px-4 py-2.5 rounded-xl bg-[#282a2e] hover:bg-[#35373b] border border-[#5f6368]/60 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer no-underline"
              title="Launch official Google Meet call in real new tab (meet.google.com)"
            >
              {/* Multi-Color Google Meet SVG Icon */}
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" fill="none">
                <path d="M42 14L32 21.5V14C32 12.3431 30.6569 11 29 11H9C7.34315 11 6 12.3431 6 14V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V26.5L42 34V14Z" fill="#00AC47" />
                <path d="M32 21.5L42 14V34L32 26.5V21.5Z" fill="#00832D" />
                <path d="M29 11H9C7.34315 11 6 12.3431 6 14V24H32V14C32 12.3431 30.6569 11 29 11Z" fill="#EA4335" />
                <path d="M32 24H6V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V24Z" fill="#2684FC" />
              </svg>
              <span>Join Google Meet (External Call)</span>
            </a>
            <button
              type="button"
              onClick={() => setShowMeetModal(true)}
              className="p-2.5 rounded-xl bg-[#282a2e] hover:bg-[#35373b] border border-[#5f6368]/60 text-[#bdc1c6] hover:text-white transition-colors cursor-pointer"
              title="Google Meet Hub: Copy link, custom URL, dual popout"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => {
              playSound('meet-join');
              setIsMeetActive(true);
            }}
            className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-[#1a73e8] hover:bg-[#1b66c9] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Code className="w-3.5 h-3.5" />
            <span>Enter Pair Code & Whiteboard</span>
          </button>
        </div>
      </div>

      {/* Main Session Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
        {/* Partner Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <img
              src={partner.peerAvatar}
              alt={partner.peerName}
              className="w-16 h-16 rounded-2xl object-cover ring-2 ring-indigo-50"
            />
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                Active Learning Partner
              </span>
              <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
                {partner.peerName}
              </h1>
              <p className="text-xs text-slate-500">{partner.peerCollege}</p>
            </div>
          </div>

          {/* Session Timing & Meeting Link */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/70 text-xs space-y-1.5 self-start sm:self-auto min-w-[240px]">
            <div className="flex items-center gap-2 text-slate-700 font-semibold">
              <Calendar className="w-4 h-4 text-indigo-600" />
              <span>{session.scheduledDate}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Clock className="w-4 h-4 text-indigo-600" />
              <span>{session.scheduledTime}</span>
            </div>
            {session.locationOrLink && (
              <div className="pt-1 text-[11px] text-indigo-700 font-medium truncate flex items-center gap-1">
                <ExternalLink className="w-3 h-3 shrink-0" />
                <span className="truncate">{session.locationOrLink}</span>
              </div>
            )}
          </div>
        </div>

        {/* Skill Exchange Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-900 block mb-1">
              What You Are Learning:
            </span>
            <p className="text-sm font-extrabold text-indigo-800">{partner.myLearningSkill}</p>
            <p className="text-xs text-indigo-600 mt-0.5 font-medium">Taught by {partner.peerName}</p>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-900 block mb-1">
              What You Are Teaching in Return:
            </span>
            <p className="text-sm font-extrabold text-purple-800">{partner.myTeachingSkill}</p>
            <p className="text-xs text-purple-600 mt-0.5 font-medium">Mutual peer knowledge exchange</p>
          </div>
        </div>

        {/* Learning Format & Logistics Card */}
        {(() => {
          const method = session.formatDetails?.method || session.method || 'Online';
          const conf = getFormatConfig(method);
          const venue = session.formatDetails?.platformOrVenue || session.locationOrLink || 'Campus / Virtual Room';
          const duration = session.formatDetails?.sessionDuration || session.formatDetails?.duration || '45-60 mins';
          const modality = session.formatDetails?.modalityStyle || session.formatDetails?.modality || 'Hands-on Practice & Live Coding';
          const outcome = session.formatDetails?.targetOutcome;

          return (
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-200/70">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${conf.badgeColor} flex items-center gap-1.5`}>
                    <Laptop className="w-3.5 h-3.5" />
                    <span>Format: {conf.name}</span>
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    ({duration})
                  </span>
                </div>
                <div className="text-xs text-slate-600 font-semibold flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-purple-600" />
                  <span>Style: {modality}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="flex items-start gap-2 text-slate-700">
                  <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-900 block">Meeting Venue / Tool:</span>
                    <span className="text-slate-600 break-words">{venue}</span>
                  </div>
                </div>

                {outcome && (
                  <div className="flex items-start gap-2 text-slate-700">
                    <Rocket className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900 block">Target Outcome:</span>
                      <span className="text-slate-600">{outcome}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* Learning Goals Checklist (Interactive!) */}
        <div className="pt-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>Step-by-Step Learning Goals</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {(goals || []).filter((g) => g.completed).length} / {(goals || []).length} completed
                </span>
              </h2>
              <p className="text-xs text-slate-500">Check off items as you master them together</p>
            </div>

            <span className="text-xs font-extrabold text-indigo-600">{session.progressPercent || 0}%</span>
          </div>

          {/* Goals List */}
          <div className="space-y-2 mb-4">
            {(goals || []).map((goal) => (
              <div
                key={goal.id}
                onClick={() => handleToggleGoal(goal.id)}
                className={`flex items-start gap-3 p-3 rounded-2xl border transition-all cursor-pointer ${
                  goal.completed
                    ? 'bg-emerald-50/50 border-emerald-200/80 text-slate-500 line-through'
                    : 'bg-white border-slate-200 hover:border-indigo-300 text-slate-800'
                }`}
              >
                <input
                  type="checkbox"
                  checked={goal.completed}
                  onChange={() => {}} // handled by div click
                  className="mt-0.5 w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <span className="text-xs sm:text-sm font-medium leading-tight flex-1">
                  {goal.text}
                </span>
              </div>
            ))}
          </div>

          {/* Add Goal Form */}
          <form onSubmit={handleAddGoal} className="flex gap-2">
            <input
              type="text"
              value={newGoalInput}
              onChange={(e) => setNewGoalInput(e.target.value)}
              placeholder="Add a new milestone or exercise topic..."
              className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30 font-medium"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Goal</span>
            </button>
          </form>
        </div>

        {/* Interactive Whiteboard Canvas with Color and Stroke Options Toolbar */}
        <SessionWhiteboardCard
          partnerName={partner.peerName}
          onOpenFullscreen={() => {
            playSound('meet-join');
            setIsMeetActive(true);
          }}
        />

        {/* Live Shared Notes Section */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">Exchange Notes & Links</h2>
              <p className="text-xs text-slate-500">Record code snippets, key advice, homework, or links</p>
            </div>

            <div className="flex items-center gap-2">
              {isSavedToast && (
                <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 animate-in fade-in">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Saved!
                </span>
              )}
              <button
                onClick={handleSaveNotes}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Notes</span>
              </button>
            </div>
          </div>

          <textarea
            rows={6}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Type meeting notes, resource links, formulas or practice problems..."
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-y"
          />
        </div>
      </div>

      {/* Google Meet Connector Hub Modal */}
      <GoogleMeetConnectorModal
        isOpen={showMeetModal}
        onClose={() => setShowMeetModal(false)}
        currentMeetUrl={resolveGoogleMeetUrl(session.locationOrLink, session.id)}
        partnerName={partner.peerName}
        partnerAvatar={partner.peerAvatar}
        skillTopic={`${session.skillSharing} ↔ ${session.skillLearning}`}
        onUpdateMeetUrl={(newUrl) => {
          onUpdateSession({
            ...session,
            locationOrLink: newUrl,
          });
        }}
      />
    </div>
  );
};
