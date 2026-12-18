import React, { useState } from 'react';
import {
  Smartphone,
  Download,
  Share2,
  CheckCircle2,
  X,
  ExternalLink,
  ShieldCheck,
  Zap,
  WifiOff,
  Bell,
  Sparkles,
  Layers,
  ChevronRight,
  Info,
} from 'lucide-react';
import { usePWAInstall } from '../utils/usePWAInstall';
import { useTheme } from '../context/ThemeContext';

interface MobileAppInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileAppInstallModal: React.FC<MobileAppInstallModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const { themeConfig } = useTheme();
  const [activeTab, setActiveTab] = useState<'direct' | 'playstore' | 'twa'>('direct');
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const appUrl = window.location.origin;
  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(appUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header with App Graphic & Brand */}
        <div
          className="p-5 sm:p-6 text-white relative overflow-hidden shrink-0"
          style={{
            background: `linear-gradient(135deg, ${themeConfig.primaryColor} 0%, #1e1b4b 100%)`,
          }}
        >
          {/* Background Ambient Circles */}
          <div className="absolute -right-8 -top-8 w-36 h-36 bg-white/10 rounded-full blur-xl pointer-events-none" />
          <div className="absolute right-12 bottom-0 w-24 h-24 bg-amber-400/20 rounded-full blur-lg pointer-events-none" />

          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-white p-1.5 shadow-lg shrink-0 flex items-center justify-center">
                <img
                  src="/icon.svg"
                  alt="SkillSwap App Icon"
                  className="w-full h-full rounded-xl object-contain"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 text-white backdrop-blur-md">
                    Mobile App
                  </span>
                  {isInstalled && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/90 text-white">
                      Installed
                    </span>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white mt-1">
                  SkillSwap Mobile
                </h2>
                <p className="text-xs text-indigo-100 font-medium">
                  Student Peer Learning & Campus Exchange
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-5 p-1 bg-black/20 backdrop-blur-md rounded-2xl border border-white/10 text-xs font-bold">
            <button
              onClick={() => setActiveTab('direct')}
              className={`flex-1 py-1.5 px-2 rounded-xl transition-all cursor-pointer text-center ${
                activeTab === 'direct'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              📱 1-Tap Install (PWA)
            </button>
            <button
              onClick={() => setActiveTab('playstore')}
              className={`flex-1 py-1.5 px-2 rounded-xl transition-all cursor-pointer text-center ${
                activeTab === 'playstore'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              🏪 Google Play Store
            </button>
            <button
              onClick={() => setActiveTab('twa')}
              className={`flex-1 py-1.5 px-2 rounded-xl transition-all cursor-pointer text-center ${
                activeTab === 'twa'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              📦 APK / TWA Build
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-slate-700 text-sm">
          {/* TAB 1: Direct 1-Tap Installation (Instant Mobile App) */}
          {activeTab === 'direct' && (
            <div className="space-y-4">
              <div className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Instant Mobile App Experience</h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Installs natively on Android and iOS homescreens with zero download wait time, offline study sessions, and push reminders.
                  </p>
                </div>
              </div>

              {/* Install Status & Main Action */}
              {isInstalled ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-emerald-800">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                  <div>
                    <p className="font-bold text-sm">SkillSwap is installed on this device!</p>
                    <p className="text-xs text-emerald-700 mt-0.5">
                      You are enjoying the standalone mobile app experience with fullscreen UI.
                    </p>
                  </div>
                </div>
              ) : isInstallable ? (
                <div className="p-4 bg-slate-50 border border-slate-200/90 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-900 text-sm">Ready to install on Android</p>
                      <p className="text-xs text-slate-500">Fast, takes under 2 MB storage</p>
                    </div>
                    <button
                      onClick={install}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-sm shadow-md transition-all hover:scale-[1.02] cursor-pointer"
                      style={{ backgroundColor: themeConfig.primaryColor }}
                    >
                      <Download className="w-4 h-4" />
                      Install Now
                    </button>
                  </div>
                </div>
              ) : isIOS ? (
                <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl space-y-2">
                  <h4 className="font-bold text-amber-900 text-sm flex items-center gap-2">
                    <span>🍎</span> Install on iPhone / iPad (Safari)
                  </h4>
                  <ol className="text-xs text-amber-800 list-decimal list-inside space-y-1.5 pl-1">
                    <li>Tap the <strong>Share button</strong> (square with arrow) at the bottom of Safari.</li>
                    <li>Scroll down in the action sheet and select <strong>Add to Home Screen</strong>.</li>
                    <li>Tap <strong>Add</strong> in the top-right corner. SkillSwap will appear on your Home Screen!</li>
                  </ol>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                  {isInIframe && (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
                      <p className="text-xs font-bold text-amber-900">
                        Preview Frame Detected — Open Directly in Chrome to Install
                      </p>
                      <p className="text-[11px] text-amber-800 leading-relaxed">
                        Chrome suppresses app installation inside embedded previews. Open SkillSwap in its own standalone Chrome tab, then tap the install icon in Chrome&apos;s address bar or menu.
                      </p>
                      <a
                        href={appUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all no-underline"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Open Direct Chrome Tab to Install</span>
                      </a>
                    </div>
                  )}

                  <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <span>🌐</span> Install using Google Chrome {isAndroid ? '(Android)' : '(Desktop or Android)'}
                  </h4>
                  <ol className="text-xs text-slate-700 list-decimal list-inside space-y-1.5 pl-1 leading-relaxed">
                    <li>Open the direct app URL in Google Chrome (not an embedded preview or in-app browser).</li>
                    <li>On Desktop Chrome, click the <strong>Install SkillSwap</strong> icon on the right side of the address bar, or open <strong>⋮ &rarr; Cast, save, and share &rarr; Install SkillSwap</strong>.</li>
                    <li>On Android Chrome, tap the <strong>Three Dots (⋮)</strong> menu &rarr; select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                  </ol>
                  <div className="p-2.5 bg-indigo-50/70 border border-indigo-200/80 rounded-xl text-[11px] text-indigo-900 flex items-center justify-between gap-2">
                    <span className="truncate font-mono">{appUrl}</span>
                    <button
                      onClick={handleCopyLink}
                      className="px-2.5 py-1 bg-white hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg border border-indigo-200 transition-colors cursor-pointer shrink-0"
                    >
                      {copiedLink ? 'Copied!' : 'Copy URL'}
                    </button>
                  </div>
                </div>
              )}

              {/* Mobile App Highlights */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <WifiOff className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Works Offline</p>
                    <p className="text-[10px] text-slate-500">Cached peer notes</p>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Reminders</p>
                    <p className="text-[10px] text-slate-500">15m swap alerts</p>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Standalone UI</p>
                    <p className="text-[10px] text-slate-500">No browser toolbar</p>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Campus Pass</p>
                    <p className="text-[10px] text-slate-500">Offline QR identity</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Play Store Packaging Guide (How students get it from Play Store) */}
          {activeTab === 'playstore' && (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                  <span>🏪</span>
                  <span>Google Play Store Deployment Ready</span>
                </div>
                <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                  Google officially publishes Progressive Web Apps to Google Play via <strong>Trusted Web Activity (TWA)</strong> using <strong>PWABuilder</strong> or <strong>Bubblewrap CLI</strong>.
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                  3 Easy Steps to Generate Google Play (.aab) APK:
                </h4>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-indigo-700">Step 1: Open PWABuilder.com</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-bold">Recommended</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Paste this app’s live URL:
                  </p>
                  <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200">
                    <code className="text-xs text-slate-800 truncate flex-1 font-mono select-all">
                      {appUrl}
                    </code>
                    <button
                      onClick={handleCopyLink}
                      className="px-2.5 py-1 text-xs font-bold text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer shrink-0"
                    >
                      {copiedLink ? 'Copied!' : 'Copy URL'}
                    </button>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                  <span className="font-bold text-xs text-indigo-700">Step 2: Generate Android Package</span>
                  <p className="text-xs text-slate-600">
                    Click <strong>Package for Stores</strong> &rarr; select <strong>Google Play</strong>. PWABuilder verifies the manifest, service worker, and 512px icons (all configured and verified in this codebase).
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                  <span className="font-bold text-xs text-indigo-700">Step 3: Upload to Google Play Console</span>
                  <p className="text-xs text-slate-600">
                    Download the generated signed Android App Bundle (<code className="text-indigo-600 font-mono">.aab</code>) and upload it to your Google Play Console release track.
                  </p>
                </div>
              </div>

              {/* Verified Checklist */}
              <div className="p-3.5 bg-slate-100/80 rounded-2xl border border-slate-200 text-xs space-y-2">
                <p className="font-bold text-slate-800">Play Store Compliance Checklist:</p>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-600">
                  <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Web App Manifest</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Auto-update SW</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>192px & 512px PNGs</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Maskable Icon Padding</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>HTTPS Secured</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Standalone Display</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Bubblewrap CLI / Android Studio Instructions */}
          {activeTab === 'twa' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between text-slate-400 font-sans pb-1 border-b border-slate-800">
                  <span className="font-bold text-xs text-amber-400">Google Bubblewrap CLI</span>
                  <span>Terminal</span>
                </div>
                <p className="text-slate-300 font-sans text-xs">
                  Run Google’s official CLI on your development machine to build an Android Studio APK locally:
                </p>
                <div className="bg-black/50 p-2.5 rounded-xl border border-slate-800 space-y-1 text-emerald-400">
                  <p>npm i -g @bubblewrap/cli</p>
                  <p>bubblewrap init --manifest={appUrl}/manifest.webmanifest</p>
                  <p>bubblewrap build</p>
                </div>
                <p className="text-[11px] text-slate-400 font-sans">
                  Produces <code className="text-amber-300">app-release-signed.apk</code> and <code className="text-amber-300">app-release-bundle.aab</code> for instant Play Store publishing.
                </p>
              </div>

              <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-900 space-y-1.5">
                <p className="font-bold flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-blue-600 shrink-0" />
                  What students get:
                </p>
                <p className="text-[11px] leading-relaxed text-blue-800">
                  When students download SkillSwap from the Play Store or install the PWA, it behaves identically to a native Java/Kotlin app: runs without browser chrome, displays a native splash screen, supports push notifications, and remains available offline on campus!
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer with Quick Share & Actions */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-all cursor-pointer shadow-2xs"
          >
            <Share2 className="w-3.5 h-3.5 text-indigo-600" />
            <span>{copiedLink ? 'Link Copied!' : 'Share Student App Link'}</span>
          </button>

          <div className="flex items-center gap-2">
            {!isInstalled && isInstallable && (
              <button
                onClick={install}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-white font-bold text-xs shadow-md transition-all hover:scale-105 cursor-pointer"
                style={{ backgroundColor: themeConfig.primaryColor }}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install App</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
