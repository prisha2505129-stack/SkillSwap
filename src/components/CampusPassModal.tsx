import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import {
  X,
  QrCode,
  Camera,
  Share2,
  Download,
  Copy,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Flame,
  Award,
  BookOpen,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { UserProfile, Student } from '../types';
import { playSound } from '../utils/audioEffects';

interface CampusPassModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  students: Student[];
  onOpenPeerProfile: (student: Student) => void;
  onShowToast: (message: string) => void;
}

export const CampusPassModal: React.FC<CampusPassModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  students,
  onOpenPeerProfile,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<'my-pass' | 'scanner'>('my-pass');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Generate QR Code data for current user
  useEffect(() => {
    if (!isOpen) return;

    const passPayload = JSON.stringify({
      app: 'SkillSwap',
      type: 'CAMPUS_PASS',
      studentId: currentUser.id,
      name: currentUser.name,
      rollNumber: currentUser.rollNumber || 'SREC-71812505000',
      college: currentUser.college,
      teachSkills: currentUser.teachSkills || [],
      learnSkills: currentUser.learnSkills || [],
      streak: currentUser.streakDays,
    });

    QRCode.toDataURL(passPayload, {
      width: 320,
      margin: 1.5,
      color: {
        dark: '#1e1b4b', // Deep indigo
        light: '#ffffff',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('QR code generation error:', err));
  }, [isOpen, currentUser]);

  // Handle Camera for scanning
  useEffect(() => {
    if (!isOpen || activeTab !== 'scanner') {
      stopCamera();
      return;
    }

    startCamera();

    return () => {
      stopCamera();
    };
  }, [isOpen, activeTab]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraActive(true);
      } else {
        setCameraError('Camera access not supported on this browser.');
      }
    } catch (err) {
      setCameraError('Camera access not active. Select a verified student below to connect directly.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const handleCopyLink = () => {
    playSound('click');
    const url = window.location.href;
    navigator.clipboard?.writeText(url).then(() => {
      setIsCopied(true);
      onShowToast('Campus Pass profile link copied to clipboard!');
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const handleShare = async () => {
    playSound('click');
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${currentUser.name}'s SkillSwap Campus Pass`,
          text: `Connect with ${currentUser.name} on SkillSwap for peer learning! Teaching: ${currentUser.teachSkills?.slice(0, 2).join(', ')}`,
          url: window.location.href,
        });
        onShowToast('Pass shared successfully!');
      } catch (err) {
        // User cancelled share
      }
    } else {
      handleCopyLink();
    }
  };

  const handleConnectPeer = (peer: Student) => {
    playSound('ping');
    stopCamera();
    onClose();
    onOpenPeerProfile(peer);
    onShowToast(`Connected with ${peer.name}'s verified Campus Pass!`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-slate-200 animate-in zoom-in-95 duration-200">
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Campus Digital Pass</h2>
              <p className="text-[11px] text-slate-500 font-medium">SREC Student Verification ID</p>
            </div>
          </div>
          <button
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-5 pt-3">
          <div className="flex bg-slate-100 p-1 rounded-2xl">
            <button
              onClick={() => {
                playSound('click');
                setActiveTab('my-pass');
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'my-pass'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>My Campus Pass</span>
            </button>
            <button
              onClick={() => {
                playSound('click');
                setActiveTab('scanner');
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'scanner'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Scan Peer QR</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {activeTab === 'my-pass' ? (
            <div className="space-y-4">
              {/* Digital Wallet Card */}
              <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 rounded-3xl p-5 text-white shadow-xl relative overflow-hidden border border-indigo-500/30">
                <div className="absolute top-0 right-0 w-44 h-44 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
                
                {/* Card Header */}
                <div className="flex items-center justify-between pb-3 border-b border-white/10 relative z-10">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🎓</span>
                    <div>
                      <p className="text-[10px] uppercase font-bold tracking-widest text-indigo-300">Campus Pass</p>
                      <p className="text-xs font-semibold text-white/90">SkillSwap Student Network</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-400/30">
                    <ShieldCheck className="w-3 h-3" />
                    Verified
                  </span>
                </div>

                {/* Student Info */}
                <div className="flex items-center gap-3.5 my-4 relative z-10">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-13 h-13 rounded-2xl object-cover ring-2 ring-white/30 shadow-md"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-extrabold text-base text-white truncate">{currentUser.name}</h3>
                    <p className="text-xs text-indigo-200 font-mono font-medium">
                      {currentUser.rollNumber || 'SREC-71812505000'}
                    </p>
                    <p className="text-[11px] text-white/70 truncate">{currentUser.college}</p>
                  </div>
                </div>

                {/* QR Code Container */}
                <div className="bg-white rounded-2xl p-4 flex flex-col items-center justify-center shadow-lg relative z-10 text-slate-900">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt="Student QR Code"
                      className="w-48 h-48 rounded-lg"
                    />
                  ) : (
                    <div className="w-48 h-48 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                      <RefreshCw className="w-6 h-6 animate-spin" />
                    </div>
                  )}
                  <p className="text-[10px] text-slate-500 font-semibold mt-2 text-center">
                    Point camera or scanner to connect in person
                  </p>
                </div>

                {/* Card Badges */}
                <div className="flex items-center justify-between pt-3.5 mt-3 text-xs border-t border-white/10 relative z-10">
                  <div className="flex items-center gap-1.5 text-amber-300 font-bold">
                    <Flame className="w-4 h-4 fill-amber-300" />
                    <span>{currentUser.streakDays}-day streak</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-indigo-200 font-medium">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{currentUser.skillsLearned} Skills learned</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={handleShare}
                  className="py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share Pass</span>
                </button>
                <button
                  onClick={handleCopyLink}
                  className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {isCopied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'Link Copied!' : 'Copy Link'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Camera Scanner Viewfinder */}
              <div className="relative bg-slate-950 rounded-3xl overflow-hidden aspect-square flex items-center justify-center border border-slate-800">
                {cameraActive ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-6 space-y-3">
                    <div className="w-14 h-14 rounded-2xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                      <Camera className="w-7 h-7" />
                    </div>
                    <p className="text-xs text-slate-300 font-medium">
                      {cameraError || 'Camera inactive. Tap below to turn on camera.'}
                    </p>
                    <button
                      onClick={startCamera}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md cursor-pointer transition-colors"
                    >
                      Enable Camera
                    </button>
                  </div>
                )}

                {/* Scanner Target Frame Overlay */}
                {cameraActive && (
                  <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-8">
                    <div className="w-48 h-48 border-2 border-indigo-400 rounded-2xl relative">
                      <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-emerald-400 -mt-1 -ml-1 rounded-tl" />
                      <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-emerald-400 -mt-1 -mr-1 rounded-tr" />
                      <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-emerald-400 -mb-1 -ml-1 rounded-bl" />
                      <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-emerald-400 -mb-1 -mr-1 rounded-br" />
                      <div className="w-full h-0.5 bg-emerald-400/80 animate-pulse mt-24 shadow-sm shadow-emerald-400" />
                    </div>
                    <p className="text-[11px] text-white/80 font-medium mt-4 bg-slate-900/80 px-3 py-1 rounded-full backdrop-blur-md">
                      Align QR code inside box
                    </p>
                  </div>
                )}
              </div>

              {/* Instant Test Scan Peer List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-800">Or Tap a Peer to Connect</p>
                  <span className="text-[10px] text-slate-400">Nearby Students</span>
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {students.slice(0, 4).map((peer) => (
                    <button
                      key={peer.id}
                      onClick={() => handleConnectPeer(peer)}
                      className="w-full flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 hover:bg-indigo-50/70 border border-slate-200 hover:border-indigo-200 transition-all text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={peer.avatar}
                          alt={peer.name}
                          className="w-9 h-9 rounded-xl object-cover"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                            {peer.name}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            Teaches: <span className="font-semibold text-slate-700">{peer.teachSkills[0]}</span>
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 group-hover:bg-indigo-600 group-hover:text-white px-2 py-1 rounded-lg transition-colors flex items-center gap-1">
                        <Zap className="w-3 h-3" />
                        Scan
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
