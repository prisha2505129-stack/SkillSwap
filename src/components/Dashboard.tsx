import React, { useState } from 'react';
import { UserProfile, SwapRequest } from '../types';
import { Sparkles, BookOpen, Users, Star, CheckCircle, Clock, Video, MessageSquare, ArrowRight, Check, X } from 'lucide-react';

interface DashboardProps {
  user: UserProfile;
  swapRequests: SwapRequest[];
  onAcceptSwap: (id: string) => void;
  onDeclineSwap: (id: string) => void;
  onCompleteSwap: (id: string) => void;
  onOpenNewSwap: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  user,
  swapRequests,
  onAcceptSwap,
  onDeclineSwap,
  onCompleteSwap,
  onOpenNewSwap,
}) => {
  const [activeTab, setActiveTab] = useState<'pending' | 'active' | 'completed'>('pending');
  const [connectedSession, setConnectedSession] = useState<string | null>(null);

  const pendingRequests = swapRequests.filter((r) => r.status === 'pending');
  const activeExchanges = swapRequests.filter((r) => r.status === 'accepted');
  const completedExchanges = swapRequests.filter((r) => r.status === 'completed');

  return (
    <section id="dashboard" className="dashboard py-16 sm:py-20 bg-slate-50/60 border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-block text-xs font-bold uppercase tracking-wider text-amber-600 bg-amber-50 px-3 py-1 rounded-full mb-2">
              Performance & Credits
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <span>🏆</span> Your Skill Dashboard
            </h2>
            <p className="mt-1 text-slate-600 text-sm sm:text-base">
              Track your skill points balance, peer reputation, and active exchange requests.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#discover"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-colors"
            >
              <span>Explore Partners</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Dashboard Cards matching exact HTML tags & classes */}
        <div className="dashboard-cards grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-12">
          
          {/* Points Card */}
          <div className="dashboard-card bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs hover:border-amber-300 hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <Sparkles className="w-5 h-5 fill-amber-400" />
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Peer Currency
              </span>
            </div>
            <div>
              <h3 id="points" className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {user.points}
              </h3>
              <p className="text-slate-500 font-semibold text-xs sm:text-sm mt-1">
                Skill Points
              </p>
            </div>
          </div>

          {/* Skills Learned Card */}
          <div className="dashboard-card bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                Acquired
              </span>
            </div>
            <div>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {user.skillsLearned}
              </h3>
              <p className="text-slate-500 font-semibold text-xs sm:text-sm mt-1">
                Skills Learned
              </p>
            </div>
          </div>

          {/* Students Helped Card */}
          <div className="dashboard-card bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Users className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Impact
              </span>
            </div>
            <div>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {user.studentsHelped}
              </h3>
              <p className="text-slate-500 font-semibold text-xs sm:text-sm mt-1">
                Students Helped
              </p>
            </div>
          </div>

          {/* Rating Card */}
          <div className="dashboard-card bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs hover:border-yellow-300 hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center font-bold">
                <Star className="w-5 h-5 fill-amber-400" />
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Top Rated
              </span>
            </div>
            <div>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                ⭐ {user.rating}
              </h3>
              <p className="text-slate-500 font-semibold text-xs sm:text-sm mt-1">
                Rating
              </p>
            </div>
          </div>

        </div>

        {/* Skill Swap Exchanges & Activity Management Area */}
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Active Skill Swaps & Requests
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage your scheduled teaching sessions and peer invitations.
              </p>
            </div>

            {/* Sub-tabs */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setActiveTab('pending')}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeTab === 'pending'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>Pending</span>
                {pendingRequests.length > 0 && (
                  <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center font-bold">
                    {pendingRequests.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('active')}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeTab === 'active'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>In Progress</span>
                <span className="text-[11px] text-slate-400">({activeExchanges.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('completed')}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeTab === 'completed'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>Completed</span>
                <span className="text-[11px] text-slate-400">({completedExchanges.length})</span>
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-5 sm:p-6 divide-y divide-slate-100">
            {activeTab === 'pending' && (
              pendingRequests.length > 0 ? (
                pendingRequests.map((req) => (
                  <div key={req.id} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                          Incoming Request
                        </span>
                        <span className="text-xs text-slate-400">{req.createdAt}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">
                        {req.fromStudentName} proposed a swap with you
                      </h4>
                      <p className="text-xs text-slate-600 max-w-xl">
                        "{req.message}"
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                        <span className="font-semibold text-slate-500">Offering:</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                          {req.teachSkillOffered}
                        </span>
                        <span className="text-slate-400">⇄</span>
                        <span className="font-semibold text-slate-500">Wants from you:</span>
                        <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold border border-indigo-200">
                          {req.learnSkillWanted}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <button
                        onClick={() => onAcceptSwap(req.id)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept (+15 pts)</span>
                      </button>
                      <button
                        onClick={() => onDeclineSwap(req.id)}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition-colors"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center text-slate-500 text-sm">
                  <p className="font-semibold">No pending swap requests</p>
                  <p className="text-xs text-slate-400 mt-1">
                    When classmates invite you to exchange skills, their proposals will show up here.
                  </p>
                </div>
              )
            )}

            {activeTab === 'active' && (
              activeExchanges.length > 0 ? (
                activeExchanges.map((req) => (
                  <div key={req.id} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                          In Progress
                        </span>
                        <span className="text-xs text-slate-400">{req.createdAt}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">
                        Pairing with {req.fromStudentName || req.toStudentName}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <span>Learning: <strong className="text-emerald-700">{req.teachSkillOffered}</strong></span>
                        <span>•</span>
                        <span>Teaching: <strong className="text-indigo-700">{req.learnSkillWanted}</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <button
                        onClick={() => setConnectedSession(connectedSession === req.id ? null : req.id)}
                        className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>{connectedSession === req.id ? 'Hide Room' : 'Join Peer Room'}</span>
                      </button>
                      <button
                        onClick={() => onCompleteSwap(req.id)}
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
                      >
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Complete (+25 pts)</span>
                      </button>
                    </div>

                    {connectedSession === req.id && (
                      <div className="w-full mt-3 p-4 rounded-xl bg-slate-900 text-white text-xs">
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
                          <span className="font-bold flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                            Live Peer Study Lounge: {req.teachSkillOffered} ⇄ {req.learnSkillWanted}
                          </span>
                          <span className="text-[11px] text-indigo-300">Room #SKILL-{req.id.slice(-4).toUpperCase()}</span>
                        </div>
                        <p className="text-slate-300 mb-3">
                          Live interactive study room ready. Connect with your partner to start collaborating!
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => onCompleteSwap(req.id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
                          >
                            Finished 45m Session (+25 pts)
                          </button>
                          <button
                            onClick={() => setConnectedSession(null)}
                            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                          >
                            Close Lounge
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="py-10 text-center text-slate-500 text-sm">
                  <p className="font-semibold">No active exchanges right now</p>
                  <p className="text-xs text-slate-400 mt-1 mb-4">
                    Send a swap proposal to any student in the Discover section to start pairing!
                  </p>
                  <a
                    href="#discover"
                    className="inline-block px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                  >
                    Find a Partner
                  </a>
                </div>
              )
            )}

            {activeTab === 'completed' && (
              completedExchanges.length > 0 ? (
                completedExchanges.map((req) => (
                  <div key={req.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                          Finished & Verified
                        </span>
                        <span className="text-xs text-slate-400">{req.createdAt}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mt-1">
                        Completed exchange with {req.toStudentName || req.fromStudentName}
                      </h4>
                      <p className="text-xs text-slate-500">
                        Exchanged {req.teachSkillOffered} for {req.learnSkillWanted}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                      +25 Skill Points
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center text-slate-500 text-sm">
                  <p className="font-semibold">No completed sessions yet</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Once you complete a skill exchange session, your points and student helped count will increment automatically.
                  </p>
                </div>
              )
            )}
          </div>
        </div>

      </div>
    </section>
  );
};
