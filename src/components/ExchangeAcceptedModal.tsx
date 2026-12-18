import React, { useState } from 'react';
import {
  CheckCircle2,
  Calendar,
  Clock,
  Video,
  MapPin,
  ArrowRight,
  Sparkles,
  Award,
  X,
  Target,
  Users,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { ExchangeSession, UserProfile } from '../types';
import { playSound } from '../utils/audioEffects';
import { resolveGoogleMeetUrl } from '../utils/googleMeetUtils';

interface ExchangeAcceptedModalProps {
  session: ExchangeSession | null;
  currentUser: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onJoinSession: (session: ExchangeSession) => void;
  onViewExchanges: () => void;
}

export const ExchangeAcceptedModal: React.FC<ExchangeAcceptedModalProps> = ({
  session,
  isOpen,
  onClose,
  onJoinSession,
  onViewExchanges,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen || !session) return null;

  const partnerInviteUrl = `${window.location.origin}${window.location.pathname}?meet=${session.id}`;

  const handleCopyLink = () => {
    playSound('click');
    navigator.clipboard?.writeText(partnerInviteUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-6 animate-in zoom-in-95 duration-200">
        {/* Celebration Header */}
        <div className="p-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shadow-inner">
              <CheckCircle2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-100 bg-white/20 px-2 py-0.5 rounded-full">
                  Skill Swap Confirmed
                </span>
                <span className="text-[11px] font-bold text-amber-200 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  +15 pts
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-white mt-0.5">
                Exchange Accepted!
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-7 space-y-5 text-xs sm:text-sm max-h-[80vh] overflow-y-auto">
          {/* Partner Connection Banner */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={session.partnerAvatar}
                alt={session.partnerName}
                className="w-12 h-12 rounded-2xl object-cover ring-2 ring-emerald-500/40 shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h4 className="font-bold text-slate-900 text-sm truncate">
                    {session.partnerName}
                  </h4>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    Partner
                  </span>
                </div>
                <p className="text-xs text-slate-500 truncate">{session.partnerCollege}</p>
                <p className="text-[11px] text-slate-400">Roll: {session.partnerRollNumber || 'SREC Peer'}</p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Status</span>
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 justify-end">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Active Session
              </span>
            </div>
          </div>

          {/* Skill Swap Breakdown Card */}
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-indigo-700 font-bold text-xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>You are learning:</span>
              </div>
              <span className="font-extrabold text-indigo-900 text-right">
                {session.skillLearning}
              </span>
            </div>

            <div className="border-t border-indigo-100/90 pt-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-slate-700 font-bold text-xs">
                <Users className="w-3.5 h-3.5 text-slate-500" />
                <span>You are teaching:</span>
              </div>
              <span className="font-extrabold text-slate-900 text-right">
                {session.skillSharing}
              </span>
            </div>
          </div>

          {/* Dedicated Section: Other User Meet Access Enabled */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 via-teal-50/60 to-indigo-50/70 border border-emerald-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Video className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-extrabold text-emerald-950 text-xs sm:text-sm">
                    Google Meet Access Enabled
                  </h4>
                  <p className="text-[11px] text-emerald-700 font-medium">
                    {session.partnerName} is authorized to join this meeting room
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white shadow-xs shrink-0">
                <UserCheck className="w-3 h-3" />
                <span>Ready to Join</span>
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Now that you accepted, both users can connect to the live session workspace with camera, mic, collaborative whiteboard, pair programming studio, and real-time chat.
            </p>

            {/* Quick Meet Entry Button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJoinSession(session);
                }}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md shadow-emerald-200 hover:shadow-emerald-300 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                <Video className="w-4 h-4 shrink-0" />
                <span>Open Live Session Room</span>
              </button>
            </div>

            {/* Direct Partner Invite Link */}
            <div className="pt-2 border-t border-emerald-200/70 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-slate-600">
                  Direct Session Link for {session.partnerName}:
                </span>
                <span className="text-emerald-700 font-semibold">
                  Share with your partner
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={partnerInviteUrl}
                  className="flex-1 bg-white px-3 py-2 rounded-xl text-[11px] font-mono text-slate-600 border border-emerald-200 truncate select-all focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 font-bold text-xs border border-emerald-200 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                </button>
                <a
                  href={partnerInviteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playSound('click')}
                  className="px-3 py-2 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 font-bold text-xs border border-indigo-200 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs no-underline"
                  title="Open session room in new tab"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">New Tab</span>
                </a>
              </div>
            </div>
          </div>

          {/* Session Timing & Venue */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Scheduled Time</p>
                <p className="font-bold text-slate-800">{session.scheduledTime}</p>
                <p className="text-[11px] text-slate-500">{session.scheduledDate}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                {session.method === 'In person' ? (
                  <MapPin className="w-4 h-4" />
                ) : (
                  <Video className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[10px] uppercase font-bold text-slate-400">Learning Venue</p>
                <p className="font-bold text-slate-800 truncate">{session.locationOrLink}</p>
                <p className="text-[11px] text-slate-500">{session.method} Format</p>
              </div>
            </div>
          </div>

          {/* Session Goals Checklist */}
          {session.goals && session.goals.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Target className="w-3.5 h-3.5 text-indigo-600" />
                <span>Session Learning Goals ({session.goals.length}):</span>
              </div>
              <ul className="space-y-1.5 text-xs">
                {session.goals.map((g, idx) => (
                  <li key={g.id} className="flex items-start gap-2 text-slate-600">
                    <span className="w-4 h-4 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className={g.completed ? 'line-through text-slate-400' : 'text-slate-700'}>
                      {g.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action Buttons to proceed further */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              onClick={() => {
                onClose();
                onJoinSession(session);
              }}
              className="flex-1 py-3.5 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Video className="w-4 h-4" />
              <span>Enter Meeting Room</span>
            </button>

            <a
              href={resolveGoogleMeetUrl(session.locationOrLink, session.id)}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3.5 px-4 rounded-2xl bg-[#202124] hover:bg-[#303134] text-white font-bold text-xs border border-slate-700 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
              title="Launch official Google Meet call in external tab"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" fill="none">
                <path d="M42 14L32 21.5V14C32 12.3431 30.6569 11 29 11H9C7.34315 11 6 12.3431 6 14V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V26.5L42 34V14Z" fill="#00AC47" />
                <path d="M32 21.5L42 14V34L32 26.5V21.5Z" fill="#00832D" />
                <path d="M29 11H9C7.34315 11 6 12.3431 6 14V24H32V14C32 12.3431 30.6569 11 29 11Z" fill="#EA4335" />
                <path d="M32 24H6V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V24Z" fill="#2684FC" />
              </svg>
              <span>Google Meet Call</span>
            </a>

            <button
              onClick={() => {
                onClose();
                onViewExchanges();
              }}
              className="py-3.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>My Exchanges</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

