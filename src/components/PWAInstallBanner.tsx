import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Share, PlusSquare, WifiOff, CheckCircle2 } from 'lucide-react';
import { playSound } from '../utils/audioEffects';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const PWAInstallBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('skillswap_pwa_dismissed') === 'true';
    } catch {
      return false;
    }
  });
  const [isStandalone, setIsStandalone] = useState<boolean>(false);
  const [showIosGuide, setShowIosGuide] = useState<boolean>(false);
  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);

  useEffect(() => {
    // Check if already installed
    const isPwa =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(isPwa);

    // Listen for beforeinstallprompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // Online/Offline detection
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleInstallClick = async () => {
    playSound('click');
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        setIsDismissed(true);
      }
      setDeferredPrompt(null);
    } else {
      // Show iOS / general mobile instructions
      setShowIosGuide(true);
    }
  };

  const handleDismiss = () => {
    playSound('click');
    setIsDismissed(true);
    try {
      localStorage.setItem('skillswap_pwa_dismissed', 'true');
    } catch {}
  };

  if (isStandalone) return null;

  return (
    <>
      {/* Offline Status Pill */}
      {isOffline && (
        <div className="fixed top-16 left-0 right-0 z-50 bg-amber-500 text-slate-950 px-4 py-2 text-xs font-bold flex items-center justify-center gap-2 shadow-md">
          <WifiOff className="w-4 h-4" />
          <span>You are currently offline. Viewing cached peer catalog & roadmap.</span>
        </div>
      )}

      {/* Install Mobile App Banner */}
      {!isDismissed && (
        <div className="bg-indigo-900 text-white px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs border-b border-indigo-700/60 shadow-xs relative z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white truncate">Install SkillSwap Mobile App</p>
              <p className="text-[10px] text-indigo-200 truncate">Fast access, offline notes & session reminders</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleInstallClick}
              className="px-3 py-1.5 rounded-xl bg-white text-indigo-900 font-extrabold text-xs hover:bg-indigo-50 transition-colors shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install</span>
            </button>
            <button
              onClick={handleDismiss}
              className="p-1 text-indigo-300 hover:text-white rounded-lg transition-colors cursor-pointer"
              title="Dismiss banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* iOS Safari / Mobile Browser Add-to-Home-Screen Instructions Modal */}
      {showIosGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-2xl">📱</span>
                <h3 className="font-extrabold text-base text-slate-900">Add to Home Screen</h3>
              </div>
              <button
                onClick={() => setShowIosGuide(false)}
                className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Enjoy SkillSwap as a standalone native-feeling mobile app with camera, microphone, and instant session notifications:
            </p>

            <div className="space-y-2.5 text-xs text-slate-800">
              <div className="flex items-start gap-2.5 p-2.5 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">1</span>
                <div>
                  <p className="font-bold flex items-center gap-1">
                    <span>Tap the</span>
                    <Share className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Share button</span>
                  </p>
                  <p className="text-[10px] text-slate-500">In Safari or Chrome bottom bar</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">2</span>
                <div>
                  <p className="font-bold flex items-center gap-1">
                    <span>Select</span>
                    <PlusSquare className="w-3.5 h-3.5 text-indigo-600" />
                    <span>"Add to Home Screen"</span>
                  </p>
                  <p className="text-[10px] text-slate-500">Scroll down the share sheet</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">3</span>
                <div>
                  <p className="font-bold">Tap "Add" in top-right</p>
                  <p className="text-[10px] text-slate-500">Launch from your phone home screen anytime!</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowIosGuide(false)}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-md"
            >
              Got it!
            </button>
          </div>
        </div>
      )}
    </>
  );
};
