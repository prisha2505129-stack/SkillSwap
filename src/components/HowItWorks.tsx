import React from 'react';

export const HowItWorks: React.FC = () => {
  return (
    <section className="how-it-works py-16 sm:py-20 bg-white border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-block text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-3">
            Simple 3-Step Exchange
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            How SkillSwap Works
          </h2>
          <p className="mt-3 text-slate-600 text-base">
            No money required. Fair, peer-to-peer knowledge exchange designed for college and university students.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="steps grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          
          {/* Step 1 */}
          <div className="step relative bg-slate-50/70 hover:bg-slate-50 border border-slate-200/80 rounded-2xl p-7 transition-all hover:shadow-md hover:border-indigo-200 group">
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex items-center justify-center text-2xl mb-5 group-hover:scale-105 transition-transform">
              👤
            </div>
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
              Step 01
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2.5">
              Create Profile
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Add the skills you know and want to learn. List your expertise level, college, and availability in seconds.
            </p>
          </div>

          {/* Step 2 */}
          <div className="step relative bg-slate-50/70 hover:bg-slate-50 border border-slate-200/80 rounded-2xl p-7 transition-all hover:shadow-md hover:border-indigo-200 group">
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex items-center justify-center text-2xl mb-5 group-hover:scale-105 transition-transform">
              🤖
            </div>
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
              Step 02
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2.5">
              Find Matches
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Our matching system finds suitable students. Search by programming language, creative tool, or academic subject.
            </p>
          </div>

          {/* Step 3 */}
          <div className="step relative bg-slate-50/70 hover:bg-slate-50 border border-slate-200/80 rounded-2xl p-7 transition-all hover:shadow-md hover:border-indigo-200 group">
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex items-center justify-center text-2xl mb-5 group-hover:scale-105 transition-transform">
              🤝
            </div>
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
              Step 03
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2.5">
              Exchange Skills
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Teach each other and grow together. Connect via video or library study sessions, earn Skill Points, and build your peer network.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
};
