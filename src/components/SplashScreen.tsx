import React from 'react';
import { ArrowRight, BookOpen, Sparkles, Users, RefreshCw, GraduationCap } from 'lucide-react';

interface SplashScreenProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onGetStarted,
  onLogin,
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex flex-col justify-between p-6 md:p-12 selection:bg-indigo-500 selection:text-white">
      {/* Top Bar Branding */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-bold tracking-tight text-slate-900">SkillSwap</span>
            <span className="hidden sm:inline-block ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
              Student Exchange
            </span>
          </div>
        </div>

        <button
          onClick={onLogin}
          className="text-sm font-semibold text-slate-700 hover:text-indigo-600 transition-colors px-4 py-2 rounded-xl hover:bg-white/60 cursor-pointer"
        >
          Sign In
        </button>
      </div>

      {/* Hero Body / Central Illustration */}
      <div className="max-w-3xl mx-auto w-full text-center my-auto py-10">
        {/* Soft Pastel Illustration Card */}
        <div className="relative inline-block mb-8">
          <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-gradient-to-tr from-indigo-200/70 via-purple-200/60 to-pink-200/70 mx-auto flex items-center justify-center shadow-xl shadow-indigo-100/50 p-4 border border-white/60 backdrop-blur-sm">
            {/* Peer exchange visual icons */}
            <div className="relative w-full h-full flex items-center justify-center">
              <div className="absolute top-2 left-4 w-12 h-12 rounded-2xl bg-white shadow-md flex items-center justify-center text-indigo-600 animate-bounce" style={{ animationDuration: '3s' }}>
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="w-16 h-16 rounded-3xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-300">
                <RefreshCw className="w-8 h-8" />
              </div>
              <div className="absolute bottom-2 right-4 w-12 h-12 rounded-2xl bg-white shadow-md flex items-center justify-center text-pink-500 animate-bounce" style={{ animationDuration: '3.5s' }}>
                <Users className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md px-3.5 py-1 rounded-full border border-indigo-100 shadow-sm flex items-center gap-1.5 text-xs font-semibold text-indigo-700 whitespace-nowrap">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            Peer-to-Peer Learning
          </div>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight mb-4">
          Learn. Share. <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Grow Together.</span>
        </h1>

        <p className="text-lg sm:text-xl text-slate-600 max-w-xl mx-auto leading-relaxed mb-6 font-medium">
          “I can teach what I know, and I can learn what I don’t know.”
        </p>

        <p className="text-sm text-slate-500 max-w-md mx-auto mb-10">
          Connect with real fellow students to swap coding, design, languages, academics, music, and more in real time.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 max-w-md mx-auto">
          <button
            onClick={onGetStarted}
            className="w-full sm:w-auto flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 px-7 rounded-2xl shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span>Sign In with Google</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* Footer Pill */}
      <div className="max-w-md mx-auto text-center text-xs text-slate-400 font-medium">
        Designed for students across campuses • 100% Peer Supported
      </div>
    </div>
  );
};
