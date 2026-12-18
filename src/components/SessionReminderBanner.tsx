import React, { useState, useEffect } from 'react';
import { Clock, Video, X } from 'lucide-react';
import { ExchangeSession } from '../types';
import { playSound } from '../utils/audioEffects';

interface SessionReminderBannerProps {
  session: ExchangeSession | null;
  onJoinSession: (session: ExchangeSession) => void;
  onDismiss?: () => void;
}

export const SessionReminderBanner: React.FC<SessionReminderBannerProps> = ({
  session,
  onJoinSession,
  onDismiss,
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [secondsRemaining, setSecondsRemaining] = useState(15 * 60); // 15 minutes = 900 seconds
  const [hasPlayedChime, setHasPlayedChime] = useState(false);

  useEffect(() => {
    if (isVisible && !hasPlayedChime) {
      playSound('notification');
      setHasPlayedChime(true);
    }
  }, [isVisible, hasPlayedChime]);

  // Live countdown timer ticking down
  useEffect(() => {
    if (!isVisible) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isVisible]);

  if (!isVisible || !session) return null;

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const timeFormatted = `${minutes}m ${seconds.toString().padStart(2, '0')}s`;

  return (
    <div className="fixed top-20 right-4 left-4 sm:left-auto sm:w-[420px] z-50 animate-in slide-in-from-top-4 fade-in duration-300 pointer-events-auto">
      <div className="bg-slate-900/95 backdrop-blur-xl text-white rounded-2xl p-3.5 shadow-2xl border border-rose-500/40 shadow-rose-950/40 ring-1 ring-white/10">
        {/* Top Header Tag */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1">
              <Clock className="w-3 h-3 text-rose-400" />
              15-Min Session Reminder
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
              Starts in {timeFormatted}
            </span>
            <button
              onClick={() => {
                playSound('click');
                setIsVisible(false);
                onDismiss?.();
              }}
              className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
              title="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="pt-2.5 flex items-center gap-3">
          <img
            src={session.partnerAvatar}
            alt={session.partnerName}
            className="w-10 h-10 rounded-xl object-cover ring-2 ring-rose-500/50 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-white truncate">
              Exchange with {session.partnerName}
            </h4>
            <p className="text-[11px] text-slate-300 truncate">
              {session.skillLearning} ↔ {session.skillSharing}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Scheduled: {session.scheduledTime || '5:30 PM Today'} • {session.method}
            </p>
          </div>

          {/* Join CTA button */}
          <button
            onClick={() => {
              playSound('meet-join');
              onJoinSession(session);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#1a73e8] hover:bg-[#1b66c9] text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-900/50 shrink-0 cursor-pointer transition-transform active:scale-95"
          >
            <Video className="w-3.5 h-3.5" />
            <span>Join Google Meet</span>
          </button>
        </div>
      </div>
    </div>
  );
};
