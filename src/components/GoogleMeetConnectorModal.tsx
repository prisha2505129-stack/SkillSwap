import React, { useState } from 'react';
import {
  ExternalLink,
  Copy,
  Check,
  Video,
  Sparkles,
  Link2,
  Share2,
  X,
  Laptop,
  CheckCircle2,
  Users,
  ShieldCheck,
  Edit3,
} from 'lucide-react';
import { playSound } from '../utils/audioEffects';
import {
  resolveGoogleMeetUrl,
  openRealGoogleMeet,
  openDualWorkspaceGoogleMeet,
} from '../utils/googleMeetUtils';

interface GoogleMeetConnectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMeetUrl: string;
  onUpdateMeetUrl?: (newUrl: string) => void;
  partnerName?: string;
  partnerAvatar?: string;
  skillTopic?: string;
}

export const GoogleMeetConnectorModal: React.FC<GoogleMeetConnectorModalProps> = ({
  isOpen,
  onClose,
  currentMeetUrl,
  onUpdateMeetUrl,
  partnerName = 'Peer Partner',
  partnerAvatar,
  skillTopic = 'Skill Exchange',
}) => {
  const [copied, setCopied] = useState(false);
  const [isEditingUrl, setIsEditingUrl] = useState(false);
  const [inputUrl, setInputUrl] = useState(currentMeetUrl || 'https://meet.google.com/new');
  const [urlSavedNotice, setUrlSavedNotice] = useState(false);

  if (!isOpen) return null;

  // Normalize meet url - guarantees genuine meet.google.com link
  const normalizedMeetUrl = resolveGoogleMeetUrl(currentMeetUrl);

  const handleCopyLink = () => {
    playSound('click');
    navigator.clipboard?.writeText(normalizedMeetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleLaunchMeetTab = () => {
    playSound('meet-join');
    openRealGoogleMeet(normalizedMeetUrl, true);
  };

  const handleLaunchInstantMeet = () => {
    playSound('meet-join');
    openRealGoogleMeet('https://meet.google.com/new', true);
  };

  const handleLaunchDualMode = () => {
    playSound('meet-join');
    openDualWorkspaceGoogleMeet(normalizedMeetUrl);
  };

  const handleSaveCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = resolveGoogleMeetUrl(inputUrl);
    if (onUpdateMeetUrl) {
      onUpdateMeetUrl(clean);
    }
    setInputUrl(clean);
    setIsEditingUrl(false);
    setUrlSavedNotice(true);
    playSound('success');
    setTimeout(() => setUrlSavedNotice(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-lg bg-[#202124] rounded-3xl border border-[#3c4043] shadow-2xl overflow-hidden text-white flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-[#202124] via-[#2d2f34] to-[#202124] border-b border-[#3c4043] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#303134] border border-[#5f6368] flex items-center justify-center shrink-0 shadow-md">
              {/* Official Google Meet Multi-Color SVG Icon */}
              <svg className="w-7 h-7" viewBox="0 0 48 48" fill="none">
                <path d="M42 14L32 21.5V14C32 12.3431 30.6569 11 29 11H9C7.34315 11 6 12.3431 6 14V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V26.5L42 34V14Z" fill="#00AC47" />
                <path d="M32 21.5L42 14V34L32 26.5V21.5Z" fill="#00832D" />
                <path d="M29 11H9C7.34315 11 6 12.3431 6 14V24H32V14C32 12.3431 30.6569 11 29 11Z" fill="#EA4335" />
                <path d="M32 24H6V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V24Z" fill="#2684FC" />
                <path d="M32 24H22V37H29C30.6569 37 32 35.6569 32 34V24Z" fill="#0066DA" />
                <path d="M6 24V34C6 35.6569 7.34315 37 9 37H16V24H6Z" fill="#00AC47" />
                <path d="M22 11H9C7.34315 11 6 12.3431 6 14V17H32V14C32 12.3431 30.6569 11 29 11H22Z" fill="#FFBA00" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-tight">Connect via Google Meet</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  meet.google.com
                </span>
              </div>
              <p className="text-xs text-[#9aa0a6] mt-0.5">
                Official Google Meet video call for {skillTopic}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#303134] hover:bg-[#3c4043] text-[#9aa0a6] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Partner & Topic Banner */}
          <div className="p-3.5 rounded-2xl bg-[#282a2e] border border-[#3c4043] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {partnerAvatar ? (
                <img src={partnerAvatar} alt={partnerName} className="w-10 h-10 rounded-xl object-cover ring-2 ring-emerald-500/40" />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-sm">
                  {partnerName.charAt(0)}
                </div>
              )}
              <div>
                <p className="text-[10px] uppercase font-bold text-[#8ab4f8] tracking-wider">Exchange Partner</p>
                <h4 className="text-xs font-bold text-white">{partnerName}</h4>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Call Ready</span>
              </span>
            </div>
          </div>

          {/* Current Google Meet Link Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#bdc1c6] flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-[#8ab4f8]" />
                <span>Google Meet URL</span>
              </span>
              <button
                type="button"
                onClick={() => setIsEditingUrl(!isEditingUrl)}
                className="text-[11px] text-[#8ab4f8] hover:text-[#aecbfa] font-medium flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Edit3 className="w-3 h-3" />
                <span>{isEditingUrl ? 'Cancel' : 'Change Link'}</span>
              </button>
            </div>

            {isEditingUrl ? (
              <form onSubmit={handleSaveCustomUrl} className="flex gap-2">
                <input
                  type="text"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  placeholder="https://meet.google.com/abc-defg-hij"
                  className="flex-1 bg-[#18191c] px-3.5 py-2.5 rounded-xl text-xs font-mono text-white border border-[#3c4043] focus:border-[#1a73e8] focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#1a73e8] hover:bg-[#1b66c9] text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  Save & Sync
                </button>
              </form>
            ) : (
              <div className="p-3 rounded-xl bg-[#18191c] border border-[#3c4043] flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-[#8ab4f8] truncate select-all">
                  {normalizedMeetUrl}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={handleCopyLink}
                    className="p-2 rounded-lg bg-[#303134] hover:bg-[#3c4043] text-white text-xs font-medium transition-colors cursor-pointer flex items-center gap-1"
                    title="Copy Google Meet Link"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span className="text-[11px]">{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            )}

            {urlSavedNotice && (
              <p className="text-[11px] text-emerald-400 font-medium flex items-center gap-1 animate-in fade-in">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Google Meet URL synchronized with your exchange session!</span>
              </p>
            )}
          </div>

          {/* Primary Action Buttons */}
          <div className="space-y-2.5">
            {/* Action 1: Open in Official Google Meet */}
            <button
              onClick={handleLaunchMeetTab}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#1a73e8] hover:bg-[#1b66c9] text-white font-extrabold text-xs shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 group active:scale-98"
            >
              <ExternalLink className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span>Launch Official Google Meet (meet.google.com)</span>
            </button>

            {/* Action 2: Dual Workspace Mode (Popout Google Meet + Keep Whiteboard/Pair Code active) */}
            <button
              onClick={handleLaunchDualMode}
              className="w-full py-3 px-4 rounded-2xl bg-[#303134] hover:bg-[#3c4043] border border-[#5f6368]/60 text-white font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
              title="Opens Google Meet in a compact popout window beside the interactive Whiteboard & Pair Code Studio"
            >
              <Laptop className="w-4 h-4 text-emerald-400" />
              <span>Dual Workspace: Popout Google Meet Side-by-Side</span>
            </button>

            {/* Action 3: Create Instant Meeting */}
            <button
              onClick={handleLaunchInstantMeet}
              className="w-full py-2.5 px-4 rounded-xl bg-transparent hover:bg-[#282a2e] text-[#9aa0a6] hover:text-white text-xs font-semibold border border-dashed border-[#5f6368] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Start Fresh Instant Google Meet (meet.google.com/new)</span>
            </button>
          </div>

          {/* SREC Workspace Assurance */}
          <div className="p-3.5 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 text-xs space-y-1">
            <div className="flex items-center gap-1.5 text-indigo-300 font-bold">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span>SREC Academic Workspace Integration</span>
            </div>
            <p className="text-[11px] text-[#9aa0a6] leading-relaxed">
              Connect with your official SREC Google Workspace login for unlimited duration, high-definition screen sharing, live audio, and synchronized Whiteboard/Pair Code tools.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#18191c] border-t border-[#3c4043] flex items-center justify-between">
          <span className="text-[11px] text-[#9aa0a6]">
            Both peers can join the same Google Meet call simultaneously.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#303134] hover:bg-[#3c4043] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
