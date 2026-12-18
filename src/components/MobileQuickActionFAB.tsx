import React, { useState } from 'react';
import { Plus, X, QrCode, Zap, MapPin, Search, Sparkles } from 'lucide-react';
import { playSound } from '../utils/audioEffects';
import { AppView } from '../types';

interface MobileQuickActionFABProps {
  onNavigate: (view: AppView) => void;
  onOpenPassModal: () => void;
  onOpenQuickRequest: () => void;
}

export const MobileQuickActionFAB: React.FC<MobileQuickActionFABProps> = ({
  onNavigate,
  onOpenPassModal,
  onOpenQuickRequest,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOpen = () => {
    playSound('click');
    setIsOpen(!isOpen);
  };

  const handleAction = (callback: () => void) => {
    playSound('click');
    setIsOpen(false);
    callback();
  };

  return (
    <div className="fixed bottom-20 right-4 sm:right-6 z-40">
      {/* Backdrop overlay when open */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Speed Dial Menu Items */}
      {isOpen && (
        <div className="flex flex-col items-end gap-2.5 mb-3 relative z-40 animate-in fade-in slide-in-from-bottom-4 duration-150">
          {/* Action 0: WhatsApp Peer Chat */}
          <button
            onClick={() => handleAction(() => onNavigate('chats'))}
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white text-slate-800 text-xs font-bold shadow-lg border border-slate-200/90 hover:bg-emerald-50 hover:text-emerald-700 transition-all cursor-pointer group"
          >
            <span className="text-[11px] text-slate-500 font-medium group-hover:text-emerald-600">Messages</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <span className="text-sm">💬</span>
            </div>
            <span>WhatsApp Peer Chat</span>
          </button>

          {/* Action 1: QR Campus Pass */}
          <button
            onClick={() => handleAction(onOpenPassModal)}
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white text-slate-800 text-xs font-bold shadow-lg border border-slate-200/90 hover:bg-indigo-50 hover:text-indigo-600 transition-all cursor-pointer group"
          >
            <span className="text-[11px] text-slate-500 font-medium group-hover:text-indigo-600">Digital ID</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <QrCode className="w-4 h-4" />
            </div>
            <span>My Campus Pass</span>
          </button>

          {/* Action 2: Quick Match Swiper */}
          <button
            onClick={() => handleAction(() => onNavigate('quick-match'))}
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white text-slate-800 text-xs font-bold shadow-lg border border-slate-200/90 hover:bg-indigo-50 hover:text-indigo-600 transition-all cursor-pointer group"
          >
            <span className="text-[11px] text-slate-500 font-medium group-hover:text-indigo-600">Card Swiper</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-colors">
              <Zap className="w-4 h-4 fill-amber-500" />
            </div>
            <span>Quick Peer Match</span>
          </button>

          {/* Action 3: Campus Study Hub */}
          <button
            onClick={() => handleAction(() => onNavigate('campus-hub'))}
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white text-slate-800 text-xs font-bold shadow-lg border border-slate-200/90 hover:bg-indigo-50 hover:text-indigo-600 transition-all cursor-pointer group"
          >
            <span className="text-[11px] text-slate-500 font-medium group-hover:text-indigo-600">Campus Venues</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <MapPin className="w-4 h-4" />
            </div>
            <span>Study Spots & Check-In</span>
          </button>

          {/* Action 4: Discover Skills */}
          <button
            onClick={() => handleAction(() => onNavigate('discover'))}
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white text-slate-800 text-xs font-bold shadow-lg border border-slate-200/90 hover:bg-indigo-50 hover:text-indigo-600 transition-all cursor-pointer group"
          >
            <span className="text-[11px] text-slate-500 font-medium group-hover:text-indigo-600">Browse</span>
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:bg-sky-600 group-hover:text-white transition-colors">
              <Search className="w-4 h-4" />
            </div>
            <span>Explore Skills</span>
          </button>
        </div>
      )}

      {/* Main Trigger Button */}
      <button
        onClick={toggleOpen}
        className={`w-13 h-13 rounded-2xl shadow-xl flex items-center justify-center text-white transition-all cursor-pointer relative z-40 active:scale-95 ${
          isOpen
            ? 'bg-slate-900 rotate-45 shadow-slate-900/40'
            : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/40 hover:scale-105'
        }`}
        title="Quick Actions"
        aria-label="Quick Actions"
      >
        <Plus className="w-6 h-6 stroke-[2.5]" />
      </button>
    </div>
  );
};
