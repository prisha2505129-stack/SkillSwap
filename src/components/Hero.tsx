import React from 'react';
import { ArrowRight, Sparkles, Repeat, CheckCircle2, ShieldCheck } from 'lucide-react';

interface HeroProps {
  onScrollToDiscover: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onScrollToDiscover }) => {
  return (
    <section id="home" className="hero relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 bg-gradient-to-b from-slate-50 via-indigo-50/20 to-white border-b border-slate-100">
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none" />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Main Hero Content */}
          <div className="hero-content lg:col-span-7 text-center lg:text-left">
            {/* Campus Tag Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-semibold mb-6 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Zero Tuition • Peer-to-Peer Campus Network</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.15] mb-6">
              Learn. Teach. <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-800 bg-clip-text text-transparent">
                Exchange Skills.
              </span>
            </h1>

            {/* Paragraph */}
            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0 mb-8 font-normal">
              Connect with students who can teach what you want to learn and learn what you can teach. Swap code, design, languages, and STEM knowledge with peer mentors on your schedule.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-10">
              <button
                id="heroDiscoverBtn"
                onClick={onScrollToDiscover}
                className="primary-btn w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-base shadow-md shadow-indigo-200 hover:shadow-lg hover:shadow-indigo-200/80 transition-all cursor-pointer active:scale-95"
              >
                <span>Find Skill Partners</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>

              <a
                href="#profile"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold text-base transition-colors"
              >
                <span>Post Your Skills</span>
              </a>
            </div>

            {/* Micro proof points */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs font-semibold text-slate-500">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Verified .edu Peers</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <span>1-on-1 Skill Barter</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Earn Skill Points</span>
              </div>
            </div>
          </div>

          {/* Hero Visual Mockup: Dynamic Peer Exchange Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md">
              {/* Decorative Blur Backdrops */}
              <div className="absolute -top-6 -left-6 w-56 h-56 bg-indigo-200/40 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -bottom-6 -right-6 w-56 h-56 bg-violet-200/40 rounded-full blur-2xl pointer-events-none" />

              {/* Card Container */}
              <div className="relative bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xl shadow-indigo-900/5">
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Live Peer Match</span>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                    100% Mutual Fit
                  </span>
                </div>

                {/* Peer 1 */}
                <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-slate-50/80 border border-slate-100">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                    alt="Prisha"
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900">You (Prisha)</h4>
                      <span className="text-[11px] font-semibold text-slate-500">UC Berkeley</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700">
                        Teaches: Python
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                        Wants: UI/UX
                      </span>
                    </div>
                  </div>
                </div>

                {/* Swap Icon Center Connector */}
                <div className="flex items-center justify-center my-3 relative">
                  <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-200">
                    <Repeat className="w-4 h-4 animate-spin [animation-duration:8s]" />
                  </div>
                </div>

                {/* Peer 2 */}
                <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-indigo-50/40 border border-indigo-100/80">
                  <img
                    src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80"
                    alt="Poojasri S"
                    className="w-12 h-12 rounded-xl object-cover border border-indigo-200"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900">Poojasri S</h4>
                      <span className="text-[11px] font-semibold text-slate-500">PSG Tech</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                        Teaches: UI/UX & Figma
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700">
                        Wants: Python
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer preview note */}
                <div className="mt-4 pt-3 text-center border-t border-slate-100">
                  <p className="text-xs text-slate-500 font-medium">
                    Both students get 1-on-1 tutoring without paying a dime 💡
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
