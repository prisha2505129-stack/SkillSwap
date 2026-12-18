import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { Check, Sparkles, User, GraduationCap, BookOpen, Target, ArrowUpRight } from 'lucide-react';

interface ProfileSectionProps {
  currentUser: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
}

export const ProfileSection: React.FC<ProfileSectionProps> = ({
  currentUser,
  onUpdateProfile,
}) => {
  const [name, setName] = useState(currentUser.name);
  const [college, setCollege] = useState(currentUser.college);
  const [teachSkills, setTeachSkills] = useState(currentUser.teachSkills.join(', '));
  const [learnSkills, setLearnSkills] = useState(currentUser.learnSkills.join(', '));
  const [skillLevel, setSkillLevel] = useState<UserProfile['skillLevel']>(currentUser.skillLevel);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Sync if current user changes from outside (e.g. login switch)
  useEffect(() => {
    setName(currentUser.name);
    setCollege(currentUser.college);
    setTeachSkills(currentUser.teachSkills.join(', '));
    setLearnSkills(currentUser.learnSkills.join(', '));
    setSkillLevel(currentUser.skillLevel);
  }, [currentUser]);

  const handleCreateProfile = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const parsedTeach = teachSkills
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const parsedLearn = learnSkills
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    onUpdateProfile({
      name: name.trim() || 'Student Peer',
      college: college.trim() || 'University Member',
      teachSkills: parsedTeach.length > 0 ? parsedTeach : ['General Studies'],
      learnSkills: parsedLearn.length > 0 ? parsedLearn : ['Web Dev'],
      skillLevel,
    });

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 4000);
  };

  const parsedTeachPreview = teachSkills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const parsedLearnPreview = learnSkills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <section id="profile" className="profile-section py-16 sm:py-20 bg-white border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-block text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-2">
            Skill Identity
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight flex items-center justify-center gap-2">
            <span>👤</span> Create Your Profile
          </h2>
          <p className="mt-2 text-slate-600 text-sm sm:text-base">
            Showcase what you can teach and what you're excited to learn. Matches are generated automatically based on your list.
          </p>
        </div>

        {savedSuccess && (
          <div className="max-w-xl mx-auto mb-8 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold">Profile published successfully!</p>
                <p className="text-xs text-emerald-700">Your skills are now visible to peer students in Discover.</p>
              </div>
            </div>
            <span className="text-xs font-bold px-2 py-1 bg-emerald-100 text-emerald-800 rounded-md shrink-0">
              +10 Skill Points
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Profile Form Matching Exact HTML Element IDs */}
          <div className="lg:col-span-7 bg-slate-50/70 border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-xs">
            <form onSubmit={handleCreateProfile} className="profile-form space-y-5">
              
              {/* Name field */}
              <div>
                <label htmlFor="studentName" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-indigo-600" /> Your Full Name
                </label>
                <input
                  type="text"
                  id="studentName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  required
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all shadow-2xs"
                />
              </div>

              {/* College field */}
              <div>
                <label htmlFor="college" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-600" /> College or University
                </label>
                <input
                  type="text"
                  id="college"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="College"
                  required
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all shadow-2xs"
                />
              </div>

              {/* Teach Skills */}
              <div>
                <label htmlFor="teachSkills" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-emerald-700">
                    <BookOpen className="w-3.5 h-3.5 text-emerald-600" /> Skills you can teach
                  </span>
                  <span className="text-[11px] font-normal text-slate-400">Comma separated</span>
                </label>
                <input
                  type="text"
                  id="teachSkills"
                  value={teachSkills}
                  onChange={(e) => setTeachSkills(e.target.value)}
                  placeholder="Skills you can teach (comma separated)"
                  required
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all shadow-2xs"
                />
                <p className="text-[11px] text-slate-500 mt-1.5">
                  e.g. Python, Git, Data Structures, Calculus I, Public Speaking
                </p>
              </div>

              {/* Learn Skills */}
              <div>
                <label htmlFor="learnSkills" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-indigo-700">
                    <Target className="w-3.5 h-3.5 text-indigo-600" /> Skills you want to learn
                  </span>
                  <span className="text-[11px] font-normal text-slate-400">Comma separated</span>
                </label>
                <input
                  type="text"
                  id="learnSkills"
                  value={learnSkills}
                  onChange={(e) => setLearnSkills(e.target.value)}
                  placeholder="Skills you want to learn (comma separated)"
                  required
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all shadow-2xs"
                />
                <p className="text-[11px] text-slate-500 mt-1.5">
                  e.g. React, UI/UX, Machine Learning, Spanish, Video Editing
                </p>
              </div>

              {/* Skill Level */}
              <div>
                <label htmlFor="skillLevel" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Your Overall Skill Level
                </label>
                <select
                  id="skillLevel"
                  value={skillLevel}
                  onChange={(e) => setSkillLevel(e.target.value as UserProfile['skillLevel'])}
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all shadow-2xs"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              {/* Primary Button matching specification */}
              <div className="pt-2">
                <button
                  type="submit"
                  id="createProfileBtn"
                  className="primary-btn w-full py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-200 hover:shadow-indigo-300 transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Create Profile</span>
                </button>
              </div>

            </form>
          </div>

          {/* Live Card Preview Side Box */}
          <div className="lg:col-span-5">
            <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                <GraduationCap className="w-40 h-40" />
              </div>

              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5 relative">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  Live Campus Preview Card
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-indigo-200">
                  {skillLevel}
                </span>
              </div>

              {/* Student Header */}
              <div className="flex items-center gap-3.5 mb-5 relative">
                <img
                  src={currentUser.avatar}
                  alt={name || 'Student'}
                  className="w-14 h-14 rounded-xl object-cover border-2 border-indigo-400/40 shadow-sm"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {name || 'Your Name'}
                  </h3>
                  <p className="text-xs text-indigo-200 font-medium flex items-center gap-1 mt-0.5">
                    <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{college || 'Your College'}</span>
                  </p>
                </div>
              </div>

              {/* Live Preview Skills - Teach */}
              <div className="mb-4 relative">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 mb-1.5 flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-emerald-400" /> Skills I Can Teach:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {parsedTeachPreview.length > 0 ? (
                    parsedTeachPreview.map((skill, idx) => (
                      <span
                        key={idx}
                        className="text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-950/70 border border-emerald-500/30 text-emerald-200"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-white/50 italic">None entered yet</span>
                  )}
                </div>
              </div>

              {/* Live Preview Skills - Learn */}
              <div className="mb-5 relative">
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-300 mb-1.5 flex items-center gap-1">
                  <Target className="w-3 h-3 text-indigo-400" /> Skills I Want To Learn:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {parsedLearnPreview.length > 0 ? (
                    parsedLearnPreview.map((skill, idx) => (
                      <span
                        key={idx}
                        className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-950/70 border border-indigo-500/30 text-indigo-200"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-white/50 italic">None entered yet</span>
                  )}
                </div>
              </div>

              {/* Card Footer */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-indigo-200 relative">
                <span>Earned 100 Skill Points</span>
                <span className="flex items-center gap-1 font-bold text-amber-300">
                  ⭐ 4.8 Rating
                </span>
              </div>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span>
                <strong>Tip:</strong> Students with both specific technical skills and complementary soft skills get matched 3x faster on SkillSwap!
              </span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
