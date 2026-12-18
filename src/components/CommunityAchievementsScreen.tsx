import React, { useState } from 'react';
import {
  Award,
  Sparkles,
  Flame,
  CheckCircle2,
  Lock,
  Trophy,
  Users,
  Repeat,
  HeartHandshake,
  Star,
  Compass,
  ArrowRight,
  ShieldCheck,
  Medal,
} from 'lucide-react';
import { Achievement, LeaderboardPeer, UserProfile } from '../types';
import { SkillRoadmap } from './SkillRoadmap';

interface CommunityAchievementsScreenProps {
  currentUser: UserProfile;
  achievements: Achievement[];
  leaderboard: LeaderboardPeer[];
  isIPhoneMode?: boolean;
}

type AchievementTab = 'all' | 'roadmap' | 'leaderboard' | 'badges';

export const CommunityAchievementsScreen: React.FC<CommunityAchievementsScreenProps> = ({
  currentUser,
  achievements,
  leaderboard,
  isIPhoneMode = false,
}) => {
  const [activeTab, setActiveTab] = useState<AchievementTab>('all');
  const safeAchievements = achievements || [];
  const safeLeaderboard = leaderboard || [];
  const unlockedCount = safeAchievements.filter((a) => a.unlocked).length;

  return (
    <div className={`${isIPhoneMode ? 'px-3.5 sm:px-4 py-4 space-y-6' : 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8'} pb-24 lg:pb-12`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold mb-2">
            <Trophy className="w-3.5 h-3.5 text-amber-600" />
            <span>SREC Campus Recognition</span>
          </div>
          <h1 className={`${isIPhoneMode ? 'text-2xl' : 'text-2xl sm:text-3xl'} font-extrabold text-slate-900 tracking-tight`}>
            Achievements & Leaderboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Celebrate skill milestones, Novice-to-Expert badges, and collaborative peer rankings across campus.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-2xl border border-slate-200/60 self-start sm:self-auto overflow-x-auto max-w-full scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'all'
                ? 'bg-white text-indigo-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('roadmap')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'roadmap'
                ? 'bg-white text-indigo-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-indigo-600" />
            <span>Skill Roadmaps</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('leaderboard')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'leaderboard'
                ? 'bg-white text-amber-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-600" />
            <span>Leaderboard</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('badges')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'badges'
                ? 'bg-white text-emerald-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Medal className="w-3.5 h-3.5 text-emerald-600" />
            <span>Badges ({unlockedCount})</span>
          </button>
        </div>
      </div>

      {/* Hero Stats Card */}
      <div className={`bg-gradient-to-r from-amber-500 via-orange-500 to-indigo-600 rounded-3xl ${isIPhoneMode ? 'p-5' : 'p-6 sm:p-8'} text-white shadow-xl relative overflow-hidden`}>
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold mb-3">
            <Trophy className="w-3.5 h-3.5 text-amber-200" />
            <span>Campus Community Milestones</span>
          </div>

          <h2 className={`${isIPhoneMode ? 'text-xl' : 'text-2xl sm:text-3xl'} font-black mb-2`}>
            Skill Sharing Makes Everyone Smarter! 🌟
          </h2>
          <p className="text-amber-100 text-xs sm:text-sm font-medium max-w-xl mb-4 leading-relaxed">
            Every exchange you conduct helps a fellow SREC student succeed in their coursework while strengthening your own fundamentals.
          </p>

          <div className={`grid ${isIPhoneMode ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'} gap-3 pt-4 border-t border-white/20`}>
            <div>
              <p className="text-[11px] text-amber-100 uppercase tracking-wider font-semibold">Community Points</p>
              <p className="text-xl sm:text-2xl font-black mt-0.5 flex items-center gap-1">
                <Sparkles className="w-4 h-4 text-amber-300 fill-amber-300" />
                <span>{currentUser.points} pts</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] text-amber-100 uppercase tracking-wider font-semibold">Peer Streak</p>
              <p className="text-xl sm:text-2xl font-black mt-0.5 flex items-center gap-1">
                <Flame className="w-4 h-4 text-amber-300 fill-amber-300" />
                <span>{currentUser.streakDays} Days</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] text-amber-100 uppercase tracking-wider font-semibold">Badges Earned</p>
              <p className="text-xl sm:text-2xl font-black mt-0.5 flex items-center gap-1">
                <Award className="w-4 h-4 text-amber-300" />
                <span>{unlockedCount} / {achievements.length}</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] text-amber-100 uppercase tracking-wider font-semibold">Peer Rating</p>
              <p className="text-xl sm:text-2xl font-black mt-0.5 flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-300 fill-amber-300" />
                <span>{currentUser.rating} / 5.0</span>
              </p>
            </div>
          </div>
        </div>

        <div className="absolute -right-8 -bottom-8 w-60 h-60 bg-white/10 rounded-full blur-xl pointer-events-none" />
      </div>

      {/* ========================================================================= */}
      {/* 1. SKILL ROADMAP & NOVICE-TO-EXPERT MILESTONE BADGES                      */}
      {/* (Requested by user to display directly in Achievements & Leaderboard)     */}
      {/* ========================================================================= */}
      {(activeTab === 'all' || activeTab === 'roadmap') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Skill Roadmaps & Milestone Badges
                </h2>
                <p className="text-xs text-slate-500">
                  Novice-to-Expert progression stages, learning objectives, SREC peer challenges, and tier rewards
                </p>
              </div>
            </div>

            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-xl">
              5 Tier Levels
            </span>
          </div>

          {/* Render the complete SkillRoadmap component */}
          <SkillRoadmap
            currentUser={currentUser}
            isIPhoneMode={isIPhoneMode}
          />
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. CAMPUS PARTICIPATION LEADERBOARD                                       */}
      {/* ========================================================================= */}
      {(activeTab === 'all' || activeTab === 'leaderboard') && (
        <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                <Trophy className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span>Campus Peer Contribution Board</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                    Top Helpful Peers
                  </span>
                </h2>
                <p className="text-xs text-slate-500">
                  Ranked by student helpfulness, sessions conducted, and positive reviews (stress-free!)
                </p>
              </div>
            </div>

            <span className="text-xs font-medium text-slate-400">Refreshed weekly</span>
          </div>

          <div className="space-y-3">
            {safeLeaderboard.map((peer) => {
              const isUser = peer.id === currentUser.id || peer.name.includes('(You)');

              return (
                <div
                  key={peer.id}
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    isUser
                      ? 'bg-indigo-50/70 border-indigo-200 shadow-2xs'
                      : 'bg-slate-50/60 border-slate-200/70 hover:bg-slate-50'
                  }`}
                >
                  {/* Rank & Avatar */}
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                        peer.rank === 1
                          ? 'bg-amber-400 text-amber-950 shadow-xs'
                          : peer.rank === 2
                          ? 'bg-slate-300 text-slate-800'
                          : peer.rank === 3
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      #{peer.rank}
                    </div>

                    <img
                      src={peer.avatar}
                      alt={peer.name}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-white shadow-2xs shrink-0"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate">{peer.name}</h4>
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-white text-indigo-700 border border-slate-200 whitespace-nowrap">
                          {peer.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {peer.college} • Top: <span className="font-semibold text-slate-700">{peer.topSkill}</span>
                      </p>
                    </div>
                  </div>

                  {/* Exchanges & Points */}
                  <div className="text-right shrink-0 pl-2">
                    <span className="text-xs sm:text-sm font-extrabold text-indigo-700 inline-flex items-center justify-end gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
                      <span>{peer.points} pts</span>
                    </span>
                    <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium whitespace-nowrap">
                      {peer.exchangesCount} swaps completed
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. PLATFORM ACHIEVEMENT BADGES                                            */}
      {/* ========================================================================= */}
      {(activeTab === 'all' || activeTab === 'badges') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                <Medal className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Platform Achievement Badges</h2>
                <p className="text-xs text-slate-500">Milestones unlocked through teaching and collaborative learning</p>
              </div>
            </div>
            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-xl shrink-0">
              {unlockedCount} of {safeAchievements.length} Unlocked
            </span>
          </div>

          <div className={`grid ${isIPhoneMode ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'} gap-4`}>
            {safeAchievements.map((ach) => (
              <div
                key={ach.id}
                className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${
                  ach.unlocked
                    ? 'bg-white border-slate-200/80 shadow-xs hover:border-indigo-300'
                    : 'bg-slate-50/70 border-dashed border-slate-200 opacity-80'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-xs ${
                        ach.unlocked ? 'bg-amber-50 border border-amber-200' : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      {ach.icon}
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        ach.unlocked
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1'
                          : 'bg-slate-200 text-slate-600 flex items-center gap-1'
                      }`}
                    >
                      {ach.unlocked ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          Unlocked
                        </>
                      ) : (
                        <>
                          <Lock className="w-3 h-3" />
                          In Progress
                        </>
                      )}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm mb-1">{ach.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{ach.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1">
                    <span>Progress</span>
                    <span>
                      {ach.progress} / {ach.maxProgress}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        ach.unlocked ? 'bg-amber-500' : 'bg-indigo-500'
                      }`}
                      style={{
                        width: `${Math.min(100, Math.round((ach.progress / ach.maxProgress) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
