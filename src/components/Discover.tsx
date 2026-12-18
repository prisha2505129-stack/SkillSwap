import React, { useState, useMemo } from 'react';
import { Student, UserProfile } from '../types';
import { Search, Star, BookOpen, GraduationCap, Sparkles, Send, Filter, Check } from 'lucide-react';

interface DiscoverProps {
  students?: Student[];
  currentUser: UserProfile;
  onRequestSwap: (student: Student) => void;
}

export const Discover: React.FC<DiscoverProps> = ({
  students = [],
  currentUser,
  onRequestSwap,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [levelFilter, setLevelFilter] = useState<string>('All');
  const [onlyMatches, setOnlyMatches] = useState(false);

  const categories = ['All', 'Python', 'Java', 'UI/UX', 'React', 'Machine Learning', 'Calculus', 'C++', 'Spanish'];

  const safeStudents = Array.isArray(students) ? students : [];

  // Calculate matching relevance with current user
  const studentMatchScores = useMemo(() => {
    const scores = new Map<string, { mutual: boolean; teachesWhatUserWants: boolean; wantsWhatUserTeaches: boolean; percent: number }>();
    
    safeStudents.forEach((s) => {
      const teachesWhatUserWants = (s.teachSkills || []).some(t => 
        (currentUser?.learnSkills || []).some(l => l.toLowerCase() === t.toLowerCase() || t.toLowerCase().includes(l.toLowerCase()) || l.toLowerCase().includes(t.toLowerCase()))
      );

      const wantsWhatUserTeaches = (s.learnSkills || []).some(l => 
        (currentUser?.teachSkills || []).some(t => t.toLowerCase() === l.toLowerCase() || l.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(l.toLowerCase()))
      );

      const mutual = teachesWhatUserWants && wantsWhatUserTeaches;
      let percent = 50;
      if (mutual) percent = 98;
      else if (teachesWhatUserWants) percent = 85;
      else if (wantsWhatUserTeaches) percent = 72;

      scores.set(s.id, { mutual, teachesWhatUserWants, wantsWhatUserTeaches, percent });
    });

    return scores;
  }, [safeStudents, currentUser]);

  // Filter students based on search term, category, level, and match filter
  const filteredStudents = useMemo(() => {
    return safeStudents.filter((student) => {
      const matchMeta = studentMatchScores.get(student.id);

      if (onlyMatches && !matchMeta?.teachesWhatUserWants && !matchMeta?.wantsWhatUserTeaches) {
        return false;
      }

      if (levelFilter !== 'All' && student.skillLevel !== levelFilter) {
        return false;
      }

      if (selectedCategory !== 'All') {
        const cat = selectedCategory.toLowerCase();
        const hasSkill = 
          student.teachSkills.some(s => s.toLowerCase().includes(cat)) ||
          student.learnSkills.some(s => s.toLowerCase().includes(cat));
        if (!hasSkill) return false;
      }

      if (!searchTerm.trim()) return true;

      const query = searchTerm.toLowerCase();
      const nameMatch = student.name.toLowerCase().includes(query);
      const collegeMatch = student.college.toLowerCase().includes(query);
      const teachMatch = student.teachSkills.some(skill => skill.toLowerCase().includes(query));
      const learnMatch = student.learnSkills.some(skill => skill.toLowerCase().includes(query));
      const bioMatch = student.bio ? student.bio.toLowerCase().includes(query) : false;

      return nameMatch || collegeMatch || teachMatch || learnMatch || bioMatch;
    });
  }, [students, searchTerm, selectedCategory, levelFilter, onlyMatches, studentMatchScores]);

  return (
    <section id="discover" className="discover py-16 sm:py-20 bg-slate-50/50 border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-block text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-2">
              Browse Campus Community
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <span>🔍</span> Discover Students
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-1.5">
              Find student peers teaching what you need, or offer your skills to help a classmate.
            </p>
          </div>

          <div className="text-sm font-semibold text-slate-500">
            Showing <span className="font-bold text-slate-900">{filteredStudents.length}</span> students available
          </div>
        </div>

        {/* Search Bar with strict ID match */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              id="searchInput"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search skill e.g. Java, Python, UI/UX..."
              className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 text-base focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold px-2 py-1 rounded-md text-slate-400 hover:text-slate-700 bg-slate-200/60"
              >
                Clear
              </button>
            )}
          </div>

          {/* Quick Skill Tags */}
          <div className="flex items-center gap-2 overflow-x-auto pt-4 pb-1 scrollbar-none text-xs">
            <span className="text-slate-400 font-semibold shrink-0 pl-1">Popular:</span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 transition-colors ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Filters Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 mt-3 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-500 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Level:
              </span>
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setLevelFilter(lvl)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    levelFilter === lvl
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <button
              onClick={() => setOnlyMatches(!onlyMatches)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                onlyMatches
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Smart Matches for My Skills</span>
              {onlyMatches && <Check className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Student List Grid with strict ID match */}
        <div id="studentList" className="student-list grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.length > 0 ? (
            filteredStudents.map((student) => {
              const matchMeta = studentMatchScores.get(student.id);

              return (
                <div
                  key={student.id}
                  className="bg-white rounded-2xl border border-slate-200/80 hover:border-indigo-300 hover:shadow-lg transition-all p-5 flex flex-col justify-between group"
                >
                  <div>
                    {/* Card Header: Avatar, Name, College, Match Pill */}
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img
                            src={student.avatar}
                            alt={student.name}
                            className="w-13 h-13 rounded-xl object-cover border border-slate-200 shadow-2xs"
                            referrerPolicy="no-referrer"
                          />
                          <span
                            className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${
                              student.status === 'online'
                                ? 'bg-emerald-500'
                                : student.status === 'available'
                                ? 'bg-blue-500'
                                : 'bg-amber-400'
                            }`}
                            title={`Status: ${student.status}`}
                          />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                            {student.name}
                          </h3>
                          <div className="flex items-center gap-1 text-xs text-slate-500 font-medium mt-0.5">
                            <GraduationCap className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            <span className="truncate max-w-[150px]">{student.college}</span>
                          </div>
                        </div>
                      </div>

                      {/* Match Score Badge */}
                      {matchMeta && matchMeta.percent >= 80 && (
                        <span
                          className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full border shrink-0 ${
                            matchMeta.mutual
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          }`}
                        >
                          {matchMeta.mutual ? '★ 98% Match' : `${matchMeta.percent}% Match`}
                        </span>
                      )}
                    </div>

                    {/* Level & Rating stats */}
                    <div className="flex items-center justify-between text-xs py-2 px-3 rounded-lg bg-slate-50 border border-slate-100 mb-4">
                      <span className="font-semibold text-slate-700">
                        Level: <span className="font-bold text-indigo-600">{student.skillLevel}</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1 font-bold text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                          {student.rating}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-500 font-medium">
                          {student.sessionsHelped} helped
                        </span>
                      </div>
                    </div>

                    {/* Bio Snippet */}
                    {student.bio && (
                      <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed italic">
                        "{student.bio}"
                      </p>
                    )}

                    {/* Skills They Can Teach */}
                    <div className="mb-3.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1 mb-1.5">
                        <BookOpen className="w-3 h-3 text-emerald-600" />
                        <span>Can Teach:</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {student.teachSkills.map((skill) => {
                          const isNeededByUser = currentUser.learnSkills.some(
                            s => s.toLowerCase() === skill.toLowerCase() || skill.toLowerCase().includes(s.toLowerCase())
                          );
                          return (
                            <span
                              key={skill}
                              className={`text-xs font-semibold px-2.5 py-1 rounded-md ${
                                isNeededByUser
                                  ? 'bg-emerald-100 text-emerald-900 ring-1 ring-emerald-300 font-bold'
                                  : 'bg-emerald-50 text-emerald-800'
                              }`}
                            >
                              {skill} {isNeededByUser && '✨'}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Skills They Want to Learn */}
                    <div className="mb-4">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1 mb-1.5">
                        <span>🎯</span>
                        <span>Wants to Learn:</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {student.learnSkills.map((skill) => {
                          const userCanTeach = currentUser.teachSkills.some(
                            s => s.toLowerCase() === skill.toLowerCase() || skill.toLowerCase().includes(s.toLowerCase())
                          );
                          return (
                            <span
                              key={skill}
                              className={`text-xs font-semibold px-2.5 py-1 rounded-md ${
                                userCanTeach
                                  ? 'bg-indigo-100 text-indigo-950 ring-1 ring-indigo-300 font-bold'
                                  : 'bg-indigo-50 text-indigo-700'
                              }`}
                            >
                              {skill} {userCanTeach && '🤝'}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Request Swap Action */}
                  <div className="pt-3 border-t border-slate-100 mt-2">
                    <button
                      onClick={() => onRequestSwap(student)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold transition-all shadow-xs active:scale-98 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Request Skill Swap</span>
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full py-16 text-center bg-white rounded-2xl border border-slate-200 p-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-indigo-50 flex items-center justify-center text-2xl text-indigo-600">
                🔍
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">No matching students found</h3>
              <p className="text-slate-500 text-sm max-w-md mx-auto mb-6">
                We couldn't find any student matching "{searchTerm}". Try a different skill tag or create your profile to be the first to teach it!
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('All');
                  setLevelFilter('All');
                  setOnlyMatches(false);
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>

      </div>
    </section>
  );
};
