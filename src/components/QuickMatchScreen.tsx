import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Repeat,
  Sparkles,
  Star,
  BookOpen,
  MapPin,
  Flame,
  CheckCircle2,
  Volume2,
  Info,
  RefreshCw,
  SlidersHorizontal,
  GraduationCap,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Student, UserProfile } from '../types';
import { playSound } from '../utils/audioEffects';

interface QuickMatchScreenProps {
  students: Student[];
  currentUser: UserProfile;
  onOpenStudentProfile: (student: Student) => void;
  onRequestExchange: (student: Student) => void;
  onSwitchToGrid: () => void;
  onShowToast: (msg: string) => void;
}

export const QuickMatchScreen: React.FC<QuickMatchScreenProps> = ({
  students,
  currentUser,
  onOpenStudentProfile,
  onRequestExchange,
  onSwitchToGrid,
  onShowToast,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastDirection, setLastDirection] = useState<'left' | 'right' | null>(null);

  // Filter students who are not current user
  const matchCandidates = students.filter((s) => s.id !== currentUser.id);
  const currentStudent = matchCandidates[currentIndex];

  const handleSwipe = (direction: 'left' | 'right') => {
    setLastDirection(direction);
    if (direction === 'right') {
      playSound('success');
      onShowToast(`Connected with ${currentStudent.name}! Proposal ready.`);
      onRequestExchange(currentStudent);
    } else {
      playSound('click');
    }

    setTimeout(() => {
      setCurrentIndex((prev) => prev + 1);
      setLastDirection(null);
    }, 200);
  };

  const handleResetDeck = () => {
    playSound('ping');
    setCurrentIndex(0);
    onShowToast('Refreshed campus peer deck!');
  };

  // Compute match percentage based on overlapping skills
  const computeMatchScore = (student: Student): number => {
    let score = 75;
    const userTeaches = currentUser.teachSkills || [];
    const userWants = currentUser.learnSkills || [];

    const reciprocal = student.learnSkills.some((s) =>
      userTeaches.some((ut) => ut.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(ut.toLowerCase()))
    );
    const wantsWhatTheyTeach = student.teachSkills.some((s) =>
      userWants.some((uw) => uw.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(uw.toLowerCase()))
    );

    if (reciprocal) score += 14;
    if (wantsWhatTheyTeach) score += 10;
    return Math.min(99, score);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-3 sm:py-6 flex flex-col min-h-[calc(100vh-140px)] justify-between space-y-4">
      {/* Top Controls Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <Zap className="w-4 h-4 fill-indigo-600" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-slate-900 tracking-tight leading-tight">
              Campus Quick Match
            </h1>
            <p className="text-[10px] text-slate-400 font-medium">Swipe to connect with peers</p>
          </div>
        </div>

        <button
          onClick={onSwitchToGrid}
          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Catalog View</span>
        </button>
      </div>

      {/* Swipe Cards Deck */}
      <div className="relative flex-1 min-h-[460px] flex items-center justify-center">
        {currentIndex < matchCandidates.length && currentStudent ? (
          <AnimatePresence>
            <motion.div
              key={currentStudent.id}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{
                x: lastDirection === 'right' ? 300 : -300,
                opacity: 0,
                rotate: lastDirection === 'right' ? 15 : -15,
              }}
              transition={{ duration: 0.25 }}
              className="w-full h-full max-h-[500px] bg-white rounded-3xl shadow-xl border border-slate-200/90 overflow-hidden flex flex-col relative select-none"
            >
              {/* Card Photo & Badges */}
              <div className="relative h-64 sm:h-72 w-full bg-slate-900 overflow-hidden">
                <img
                  src={currentStudent.avatar}
                  alt={currentStudent.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                {/* Compatibility Badge */}
                <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-600/90 backdrop-blur-md text-white text-xs font-black shadow-md border border-indigo-400/40">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                  <span>{computeMatchScore(currentStudent)}% Match</span>
                </div>

                {/* Verification Badge */}
                <div className="absolute top-3.5 right-3.5 flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/90 backdrop-blur-md text-white text-[11px] font-bold shadow-md">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Verified</span>
                </div>

                {/* Name & College Overlay */}
                <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-black text-white tracking-tight drop-shadow-xs">
                      {currentStudent.name}, <span className="font-normal text-white/80">{currentStudent.year}</span>
                    </h2>
                    <div className="flex items-center gap-1 text-amber-300 text-xs font-bold bg-black/40 px-2 py-0.5 rounded-lg backdrop-blur-xs">
                      <Star className="w-3.5 h-3.5 fill-amber-300" />
                      <span>{currentStudent.rating.toFixed(1)}</span>
                    </div>
                  </div>
                  <p className="text-xs text-white/80 truncate font-medium">{currentStudent.college}</p>
                </div>
              </div>

              {/* Card Details */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-2.5">
                  {/* Teach / Learn Skills Tags */}
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                      Teaches
                    </span>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {currentStudent.teachSkills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-xl bg-indigo-50/70 border border-indigo-100 text-indigo-900 text-xs font-bold"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      Wants to Learn
                    </span>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {currentStudent.learnSkills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-xl bg-emerald-50/70 border border-emerald-100 text-emerald-900 text-xs font-semibold"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Bio snippet */}
                  <p className="text-xs text-slate-600 line-clamp-2 italic font-normal">
                    "{currentStudent.bio}"
                  </p>
                </div>

                {/* Footer Quick Info */}
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>{currentStudent.preferredVenueOrTool || 'Campus Central Library'}</span>
                  </span>
                  <span className="font-semibold text-slate-700">
                    {currentStudent.sessionsHelped} sessions completed
                  </span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-4 shadow-lg w-full">
            <div className="w-16 h-16 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto text-2xl">
              🎉
            </div>
            <h3 className="text-lg font-extrabold text-slate-900">
              {matchCandidates.length === 0
                ? 'No other students registered yet'
                : "You've seen all nearby peers!"}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
              {matchCandidates.length === 0
                ? 'Share this app link with a classmate or friend so they can sign in with Google and swap skills with you live.'
                : 'Check back soon for new students joining SkillSwap, or browse the full skill catalog.'}
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={handleResetDeck}
                className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Start Over</span>
              </button>
              <button
                onClick={onSwitchToGrid}
                className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
              >
                Catalog Grid
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Floating Action Buttons (Tinder Style) */}
      {currentIndex < matchCandidates.length && currentStudent && (
        <div className="flex items-center justify-center gap-5 pt-2">
          {/* Pass Button */}
          <button
            onClick={() => handleSwipe('left')}
            className="w-14 h-14 rounded-full bg-white hover:bg-rose-50 text-rose-500 hover:text-rose-600 border border-slate-200 shadow-md hover:shadow-lg flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95"
            title="Pass to next peer"
          >
            <X className="w-6 h-6 stroke-[2.5]" />
          </button>

          {/* Info Button */}
          <button
            onClick={() => {
              playSound('click');
              onOpenStudentProfile(currentStudent);
            }}
            className="w-11 h-11 rounded-full bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 shadow-sm flex items-center justify-center transition-all cursor-pointer hover:scale-105"
            title="View full student profile"
          >
            <Info className="w-5 h-5" />
          </button>

          {/* Swap / Connect Button */}
          <button
            onClick={() => handleSwipe('right')}
            className="w-14 h-14 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg hover:shadow-indigo-300/50 flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95"
            title="Request Skill Swap"
          >
            <Repeat className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>
      )}
    </div>
  );
};
