import React, { useState, useRef } from 'react';
import {
  Inbox,
  Send,
  Check,
  X,
  Clock,
  Video,
  Sparkles,
  Volume2,
  Play,
  Pause,
} from 'lucide-react';
import { SkillRequest, Student, AppView, UserProfile } from '../types';
import { isUserRecipient, isUserSender } from '../utils/userFilter';

interface SkillRequestsScreenProps {
  requests: SkillRequest[];
  students: Student[];
  currentUser: UserProfile;
  initialTab?: 'incoming' | 'outgoing';
  highlightedRequestId?: string | null;
  onAcceptRequest: (request: SkillRequest) => void;
  onDeclineRequest: (requestId: string) => void;
  onWithdrawRequest?: (requestId: string) => void;
  onOpenStudentProfile: (student: Student) => void;
  onNavigate: (view: AppView) => void;
  onOpenSessionMeet?: (req: SkillRequest) => void;
  isIPhoneMode?: boolean;
}

export const SkillRequestsScreen: React.FC<SkillRequestsScreenProps> = ({
  requests,
  students,
  currentUser,
  initialTab = 'incoming',
  highlightedRequestId = null,
  onAcceptRequest,
  onDeclineRequest,
  onWithdrawRequest,
  onOpenStudentProfile,
  onNavigate,
  onOpenSessionMeet,
  isIPhoneMode = false,
}) => {
  const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>(initialTab);

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  const handleToggleVoicePlay = (reqId: string, url: string) => {
    if (playingVoiceId === reqId) {
      activeAudioRef.current?.pause();
      setPlayingVoiceId(null);
    } else {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
      }
      const audio = new Audio(url);
      activeAudioRef.current = audio;
      audio.onended = () => setPlayingVoiceId(null);
      audio.play().then(() => {
        setPlayingVoiceId(reqId);
      }).catch(console.error);
    }
  };

  const safeRequests = requests || [];

  const incomingRequests = safeRequests.filter((r) => isUserRecipient(r, currentUser));
  const outgoingRequests = safeRequests.filter((r) => isUserSender(r, currentUser));
  const displayedRequests = activeTab === 'incoming' ? incomingRequests : outgoingRequests;

  const findStudentForRequest = (req: SkillRequest): Student | undefined => {
    const targetId = activeTab === 'incoming' ? req.fromStudentId : req.toStudentId;
    return students.find((s) => s.id === targetId || (s.rollNumber && s.rollNumber === targetId));
  };

  return (
    <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8 pb-24 lg:pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Skill Swap Requests
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review incoming proposals from fellow students or manage swap requests you have sent out.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            onClick={() => onNavigate('discover')}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-md shadow-indigo-200 transition-all flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Browse More Skills</span>
          </button>
        </div>
      </div>

      {/* Segmented Tabs (Clickable!) */}
      <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-xs max-w-sm">
        <button
          onClick={() => setActiveTab('incoming')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'incoming'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Inbox className="w-3.5 h-3.5" />
          <span>Received ({incomingRequests.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('outgoing')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'outgoing'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Send className="w-3.5 h-3.5" />
          <span>Sent ({outgoingRequests.length})</span>
        </button>
      </div>

      {/* Requests List */}
      {displayedRequests.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 p-8">
          <Inbox className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">
            No {activeTab === 'incoming' ? 'incoming' : 'sent'} requests
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {activeTab === 'incoming'
              ? 'When other campus peers request a skill exchange with you, their proposals will appear here.'
              : 'You haven’t sent any outgoing requests recently. Discover students to initiate your first exchange!'}
          </p>
          <button
            onClick={() => onNavigate('discover')}
            className="mt-4 px-4 py-2 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-xl hover:bg-indigo-100 transition-colors cursor-pointer"
          >
            Find a Skill Partner
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedRequests.map((req) => {
            const studentObj = findStudentForRequest(req);
            const peerName = activeTab === 'incoming' ? req.fromStudentName : req.toStudentName;
            const peerAvatar = activeTab === 'incoming' ? req.fromStudentAvatar : req.toStudentAvatar;
            const peerCollege = activeTab === 'incoming' ? req.fromStudentCollege : (req.toStudentCollege || 'Sri Ramakrishna Engineering College (SREC)');

            const isJustSent = req.id === highlightedRequestId;

            return (
              <div
                key={req.id}
                className={`bg-white rounded-3xl border transition-all p-5 sm:p-6 ${
                  isJustSent
                    ? 'border-indigo-400 ring-4 ring-indigo-50 shadow-md'
                    : 'border-slate-200/80 hover:border-indigo-300 hover:shadow-md'
                }`}
              >
                {isJustSent && (
                  <div className="mb-3.5 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold flex items-center justify-between animate-in fade-in slide-in-from-top-1 duration-200">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600 fill-indigo-200 animate-spin" />
                      <span>Proposal successfully delivered to {req.toStudentName}!</span>
                    </span>
                    <span className="text-[10px] text-indigo-700 bg-white px-2 py-0.5 rounded-md font-mono font-bold shadow-2xs">
                      Just now
                    </span>
                  </div>
                )}

                <div className={`flex ${isIPhoneMode ? 'flex-col' : 'flex-col lg:flex-row lg:items-center'} justify-between gap-4 sm:gap-5`}>
                  {/* Left Column: Peer Info & Message */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3.5 mb-3">
                      <img
                        src={peerAvatar}
                        alt={peerName}
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-slate-100 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-slate-900 text-base">
                            {activeTab === 'outgoing' ? `To: ${peerName}` : peerName}
                          </h3>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              req.status === 'accepted'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : req.status === 'declined'
                                ? 'bg-slate-100 text-slate-600'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {req.status === 'pending'
                              ? activeTab === 'incoming' ? 'Pending Your Review' : 'Sent • Awaiting Response'
                              : req.status === 'accepted'
                              ? 'Accepted & Scheduled'
                              : 'Declined'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">{peerCollege} • {req.date}</p>
                      </div>
                    </div>

                    {/* Proposal Pills */}
                    <div className="flex flex-wrap items-center gap-2 mb-3 text-xs">
                      <div className="px-3 py-1 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 font-semibold">
                        {activeTab === 'incoming' ? `${peerName.split(' ')[0]} Teaches:` : 'You Teach:'} {req.teachSkillOffered}
                      </div>
                      <span className="text-slate-400 font-bold">⇄</span>
                      <div className="px-3 py-1 rounded-xl bg-purple-50 border border-purple-100 text-purple-700 font-semibold">
                        {activeTab === 'incoming' ? 'In return for:' : 'You Learn:'} {req.learnSkillWanted}
                      </div>
                      <div className="text-slate-500 font-medium ml-1">
                        via {req.preferredMethod} ({req.preferredTime})
                      </div>
                    </div>

                    {/* Note Message */}
                    <p className="text-xs sm:text-sm text-slate-700 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/60 leading-relaxed font-normal">
                      "{req.message}"
                    </p>

                    {/* Attached Voice Note Audio Player */}
                    {req.voiceNote && (
                      <div className="mt-2.5 inline-flex items-center gap-3 bg-indigo-50/80 border border-indigo-200/90 rounded-2xl px-3.5 py-2">
                        <button
                          type="button"
                          onClick={() => handleToggleVoicePlay(req.id, req.voiceNote!.audioUrl)}
                          className="w-7 h-7 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center transition-all cursor-pointer shadow-xs"
                        >
                          {playingVoiceId === req.id ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5 ml-0.5" />
                          )}
                        </button>
                        <div className="text-xs">
                          <p className="font-bold text-indigo-900 flex items-center gap-1.5">
                            <Volume2 className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Voice Note Pitch</span>
                          </p>
                          <p className="text-[10px] text-indigo-600 font-mono">
                            {req.voiceNote.durationSeconds}s audio message
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Actions */}
                  <div className="flex flex-row lg:flex-col items-center lg:items-end justify-end gap-2.5 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    {studentObj && (
                      <button
                        onClick={() => onOpenStudentProfile(studentObj)}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                      >
                        View Profile
                      </button>
                    )}

                    {activeTab === 'incoming' && req.status === 'pending' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onDeclineRequest(req.id)}
                          className="px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl border border-red-200 transition-colors cursor-pointer"
                        >
                          Decline
                        </button>
                        <button
                          onClick={() => onAcceptRequest(req)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-200 transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Accept & Swap</span>
                        </button>
                      </div>
                    )}

                    {activeTab === 'incoming' && req.status === 'declined' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onAcceptRequest(req)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-200 hover:shadow-indigo-300 transition-all flex items-center gap-1.5 cursor-pointer"
                          title="Accept this skill exchange proposal"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Accept & Swap</span>
                        </button>
                      </div>
                    )}

                    {activeTab === 'outgoing' && req.status === 'pending' && onWithdrawRequest && (
                      <button
                        onClick={() => onWithdrawRequest(req.id)}
                        className="px-3.5 py-2 text-xs font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl border border-slate-200 hover:border-red-200 transition-colors cursor-pointer"
                        title="Cancel this exchange proposal"
                      >
                        Withdraw Proposal
                      </button>
                    )}

                    {req.status === 'accepted' && (
                      <div className="flex items-center gap-2 flex-wrap">
                        {onOpenSessionMeet && (
                          <button
                            type="button"
                            onClick={() => onOpenSessionMeet(req)}
                            className="px-3.5 py-2 bg-[#1a73e8] hover:bg-[#1b66c9] text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                          >
                            <Video className="w-3.5 h-3.5" />
                            <span>Join Meet</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onNavigate('exchanges')}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <span>Session Details</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
