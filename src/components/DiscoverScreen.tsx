import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Filter,
  SlidersHorizontal,
  Star,
  Sparkles,
  ArrowUpDown,
  BookOpen,
  Send,
  UserCheck,
  CheckCircle2,
  GraduationCap,
  Hash,
  Phone,
  Mail,
  Video,
  MapPin,
  Code,
  Rocket,
  Zap,
  MessageSquare,
  Laptop,
  Tag,
  Flame,
  X,
} from 'lucide-react';
import { Student, SkillCategory, SkillLevel, UserProfile, LearningMethod } from '../types';
import { LEARNING_FORMATS, getFormatConfig } from '../data/learningFormats';
import {
  searchStudentsBySkills,
  isSkillMatching,
  POPULAR_SKILL_SEARCH_TAGS,
  SkillSearchScope,
  StudentSkillSearchResult,
} from '../utils/skillSearch';

interface DiscoverScreenProps {
  students: Student[];
  currentUser: UserProfile;
  initialSearch?: string;
  initialCategory?: SkillCategory | 'All';
  onOpenStudentProfile: (student: Student) => void;
  onRequestExchange: (student: Student) => void;
  onSwitchToQuickMatch?: () => void;
  isIPhoneMode?: boolean;
}

export const DiscoverScreen: React.FC<DiscoverScreenProps> = ({
  students = [],
  currentUser,
  initialSearch = '',
  initialCategory = 'All',
  onOpenStudentProfile,
  onRequestExchange,
  onSwitchToQuickMatch,
  isIPhoneMode = false,
}) => {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [skillScope, setSkillScope] = useState<SkillSearchScope>('all');
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory | 'All'>(initialCategory);
  const [selectedLevel, setSelectedLevel] = useState<SkillLevel | 'All'>('All');
  const [selectedFormat, setSelectedFormat] = useState<LearningMethod | 'All'>('All');
  const [sortBy, setSortBy] = useState<'match' | 'rating' | 'exchanges'>('match');

  // Synchronize search and category when props change (from Home hero search or recommended skill chips)
  useEffect(() => {
    if (initialSearch !== undefined) {
      setSearchTerm(initialSearch);
    }
  }, [initialSearch]);

  useEffect(() => {
    if (initialCategory !== undefined) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  const getStudentFormats = (s: Student): LearningMethod[] => {
    if (s.preferredFormats && s.preferredFormats.length > 0) {
      return s.preferredFormats;
    }
    if (s.category === 'Programming') {
      return ['Pair Programming', 'Online', 'In person'];
    } else if (s.category === 'Design') {
      return ['Online', 'Pair Programming', 'Async Chat'];
    } else if (s.category === 'Academics') {
      return ['In person', 'Quick Doubts', 'Online'];
    } else if (s.category === 'Sports' || s.category === 'Music') {
      return ['In person', 'Online'];
    }
    return ['Online', 'In person', 'Async Chat'];
  };

  const getFormatIcon = (iconName: string) => {
    switch (iconName) {
      case 'video':
        return <Video className="w-3 h-3" />;
      case 'map-pin':
        return <MapPin className="w-3 h-3" />;
      case 'code':
        return <Code className="w-3 h-3" />;
      case 'message-square':
        return <MessageSquare className="w-3 h-3" />;
      case 'rocket':
        return <Rocket className="w-3 h-3" />;
      case 'zap':
        return <Zap className="w-3 h-3" />;
      default:
        return <Video className="w-3 h-3" />;
    }
  };

  const safeStudents = useMemo(() => {
    return Array.isArray(students) ? students : [];
  }, [students]);

  const categories: Array<SkillCategory | 'All'> = [
    'All',
    'Programming',
    'Design',
    'Communication',
    'Languages',
    'Music',
    'Photography',
    'Sports',
    'Academics',
    'Other Skills',
  ];

  // Match calculation comparing student's teach skills with user's learn skills
  const getMatchScore = (student: Student): number => {
    const userDetailed = currentUser?.detailedSkills || [];
    const userLearn = userDetailed
      .filter((s) => s.type === 'learn')
      .map((s) => s.name.toLowerCase());

    const userTeach = userDetailed
      .filter((s) => s.type === 'teach')
      .map((s) => s.name.toLowerCase());

    let matchCount = 0;

    // Student can teach what user wants to learn
    (student.teachSkills || []).forEach((ts) => {
      if (userLearn.some((ul) => ul.includes(ts.toLowerCase()) || ts.toLowerCase().includes(ul))) {
        matchCount += 2;
      }
    });

    // User can teach what student wants to learn (mutual exchange bonus!)
    (student.learnSkills || []).forEach((ls) => {
      if (userTeach.some((ut) => ut.includes(ls.toLowerCase()) || ls.toLowerCase().includes(ut))) {
        matchCount += 2;
      }
    });

    if (matchCount === 0) return 70 + (student.name.length % 15);
    return Math.min(98, 70 + matchCount * 7);
  };

  // Perform smart search scoring and filtering
  const { filteredStudents, searchResultMap, teachMatchesCount, learnMatchesCount, totalQueryMatches } = useMemo(() => {
    const hasQuery = Boolean(searchTerm.trim());
    const resultMap = new Map<string, StudentSkillSearchResult>();

    let eligibleStudents = safeStudents;

    // Filter by Category
    if (selectedCategory !== 'All') {
      eligibleStudents = eligibleStudents.filter((s) => s.category === selectedCategory);
    }

    // Filter by Level
    if (selectedLevel !== 'All') {
      eligibleStudents = eligibleStudents.filter((s) => s.skillLevel === selectedLevel);
    }

    // Filter by Format
    if (selectedFormat !== 'All') {
      eligibleStudents = eligibleStudents.filter((s) => getStudentFormats(s).includes(selectedFormat));
    }

    if (!hasQuery) {
      // No search query: standard sorting
      const sorted = [...eligibleStudents].sort((a, b) => {
        if (sortBy === 'rating') {
          return (b.rating || 0) - (a.rating || 0);
        }
        if (sortBy === 'exchanges') {
          return (b.sessionsHelped || 0) - (a.sessionsHelped || 0);
        }
        return getMatchScore(b) - getMatchScore(a);
      });

      return {
        filteredStudents: sorted,
        searchResultMap: resultMap,
        teachMatchesCount: 0,
        learnMatchesCount: 0,
        totalQueryMatches: 0,
      };
    }

    // Search query active: compute results across the filtered pool
    const allQueryResults = searchStudentsBySkills(eligibleStudents, searchTerm, 'all');
    let tCount = 0;
    let lCount = 0;

    allQueryResults.forEach((res) => {
      if (res.matchedTeachSkills.length > 0) tCount++;
      if (res.matchedLearnSkills.length > 0) lCount++;
    });

    // Apply scope filter ('all' | 'teach' | 'learn')
    const scopedResults = searchStudentsBySkills(eligibleStudents, searchTerm, skillScope);
    scopedResults.forEach((res) => {
      resultMap.set(res.student.id, res);
    });

    const sortedStudents = scopedResults
      .map((res) => res.student)
      .sort((a, b) => {
        const scoreA = resultMap.get(a.id)?.score || 0;
        const scoreB = resultMap.get(b.id)?.score || 0;

        if (sortBy === 'rating') {
          return (b.rating || 0) - (a.rating || 0);
        }
        if (sortBy === 'exchanges') {
          return (b.sessionsHelped || 0) - (a.sessionsHelped || 0);
        }
        // Match sort: combine skill relevance score and user exchange match score
        return scoreB + getMatchScore(b) - (scoreA + getMatchScore(a));
      });

    return {
      filteredStudents: sortedStudents,
      searchResultMap: resultMap,
      teachMatchesCount: tCount,
      learnMatchesCount: lCount,
      totalQueryMatches: allQueryResults.length,
    };
  }, [safeStudents, searchTerm, skillScope, selectedCategory, selectedLevel, selectedFormat, sortBy, currentUser]);

  const handleQuickSkillClick = (tagQuery: string, cat?: SkillCategory) => {
    setSearchTerm(tagQuery);
    if (cat && selectedCategory !== 'All' && selectedCategory !== cat) {
      setSelectedCategory('All');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6 pb-24 lg:pb-12">
      {/* Header & Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Peer Skill Directory</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Skill Discovery
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Search peer students by skill (e.g. Python, Figma, French, Guitar), student name, or department.
          </p>
        </div>

        {/* Action Controls: Quick Match & Counter */}
        <div className="flex items-center gap-2.5 self-start md:self-auto flex-wrap">
          {onSwitchToQuickMatch && (
            <button
              onClick={onSwitchToQuickMatch}
              className="px-3.5 py-2 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md hover:scale-105"
            >
              <Zap className="w-3.5 h-3.5 fill-white" />
              <span>⚡ Quick Match Cards</span>
            </button>
          )}

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-white px-3.5 py-2 rounded-2xl border border-slate-200 shadow-xs">
            <GraduationCap className="w-4 h-4 text-indigo-600" />
            <span>
              {searchTerm.trim() ? (
                <>
                  <strong className="text-indigo-700 font-bold">{filteredStudents.length}</strong> peers found
                </>
              ) : (
                <>
                  <strong>{filteredStudents.length}</strong> Students Available
                </>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Search & Sort Controls Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Main Search Field */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-indigo-600 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search skill (Python, React, Figma, German, Chess, Guitar, DSA)..."
              className="w-full pl-11 pr-20 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-600 transition-all font-medium text-slate-900 placeholder:text-slate-400"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-700 font-bold px-2 py-1 bg-slate-200/60 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors"
                title="Clear search"
              >
                Clear
              </button>
            )}
          </div>

          {/* Skill Scope Filter: All | Can Teach | Wants to Learn */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-600 whitespace-nowrap flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-indigo-600" />
              <span>Skill Role:</span>
            </label>
            <select
              value={skillScope}
              onChange={(e) => setSkillScope(e.target.value as SkillSearchScope)}
              className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
            >
              <option value="all">All (Teach & Learn)</option>
              <option value="teach">Can Teach (Find Mentors)</option>
              <option value="learn">Wants to Learn (Study Buddies)</option>
            </select>
          </div>

          {/* Level Filter */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-600 whitespace-nowrap">Level:</label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as SkillLevel | 'All')}
              className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          {/* Preferred Format Filter */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-600 whitespace-nowrap flex items-center gap-1">
              <Laptop className="w-3.5 h-3.5 text-indigo-600" />
              <span>Format:</span>
            </label>
            <select
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value as LearningMethod | 'All')}
              className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer max-w-[175px] truncate"
            >
              <option value="All">All Formats</option>
              {LEARNING_FORMATS.map((fmt) => (
                <option key={fmt.id} value={fmt.id}>
                  {fmt.shortLabel}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-600 whitespace-nowrap flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sort:</span>
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'match' | 'rating' | 'exchanges')}
              className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
            >
              <option value="match">Best Skill Match</option>
              <option value="rating">Top Rated (Stars)</option>
              <option value="exchanges">Most Exchanges</option>
            </select>
          </div>
        </div>

        {/* Popular Skill Search Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 shrink-0 mr-1">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            Trending Skills:
          </span>
          {POPULAR_SKILL_SEARCH_TAGS.map((tag) => {
            const isCurrent = searchTerm.toLowerCase().trim() === tag.query.toLowerCase();
            return (
              <button
                key={tag.label}
                onClick={() => handleQuickSkillClick(tag.query, tag.category)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-indigo-600 text-white shadow-xs scale-105'
                    : 'bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 border border-slate-200/80 hover:border-indigo-200'
                }`}
              >
                <span>{tag.icon}</span>
                <span>{tag.label}</span>
              </button>
            );
          })}
        </div>

        {/* Horizontal Category Chips */}
        <div className="pt-2 border-t border-slate-100 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1 shrink-0 mr-1">
            <Filter className="w-3.5 h-3.5" />
            Category:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/80'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Active Search Results Banner */}
      {searchTerm.trim() && (
        <div className="bg-indigo-50/80 border border-indigo-100/90 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-900">
                Found {filteredStudents.length} peer{filteredStudents.length === 1 ? '' : 's'} matching skill{' '}
                <span className="text-indigo-700 bg-indigo-100/70 px-2 py-0.5 rounded-md font-extrabold">
                  "{searchTerm}"
                </span>
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {teachMatchesCount} can teach this skill • {learnMatchesCount} want to learn
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <div className="flex items-center bg-white border border-indigo-100 rounded-xl p-0.5 shadow-2xs">
              <button
                onClick={() => setSkillScope('all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  skillScope === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-indigo-600'
                }`}
              >
                All ({totalQueryMatches})
              </button>
              <button
                onClick={() => setSkillScope('teach')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  skillScope === 'teach'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-indigo-600'
                }`}
              >
                Can Teach ({teachMatchesCount})
              </button>
              <button
                onClick={() => setSkillScope('learn')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  skillScope === 'learn'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-indigo-600'
                }`}
              >
                Learners ({learnMatchesCount})
              </button>
            </div>

            <button
              onClick={() => {
                setSearchTerm('');
                setSkillScope('all');
              }}
              className="p-1.5 text-slate-400 hover:text-slate-700 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 cursor-pointer"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Student Cards Grid */}
      {filteredStudents.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 p-8 space-y-4">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
          <div>
            <h3 className="text-base font-bold text-slate-800">
              {safeStudents.length === 0
                ? 'No other students have joined yet'
                : searchTerm.trim()
                ? `No peers found matching "${searchTerm}"`
                : 'No student peers found'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {safeStudents.length === 0
                ? 'Share the SkillSwap app link with classmates so they can sign in with Google and appear here for live skill swaps!'
                : 'Try searching for popular campus skills like Python, React, German, Chess, or Acoustic Guitar.'}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 pt-2 max-w-md mx-auto">
            {POPULAR_SKILL_SEARCH_TAGS.slice(0, 6).map((tag) => (
              <button
                key={tag.label}
                onClick={() => {
                  setSearchTerm(tag.query);
                  setSelectedCategory('All');
                  setSelectedLevel('All');
                  setSelectedFormat('All');
                  setSkillScope('all');
                }}
                className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-xl border border-indigo-100 transition-colors cursor-pointer"
              >
                {tag.icon} {tag.label}
              </button>
            ))}
          </div>

          <div>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
                setSelectedLevel('All');
                setSelectedFormat('All');
                setSkillScope('all');
              }}
              className="mt-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        </div>
      ) : (
        <div className={`grid ${isIPhoneMode ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'} gap-4 sm:gap-5`}>
          {filteredStudents.map((student) => {
            const matchScore = getMatchScore(student);
            const searchDetails = searchResultMap.get(student.id);
            const matchedTeach = searchDetails?.matchedTeachSkills || [];
            const matchedLearn = searchDetails?.matchedLearnSkills || [];
            const hasSkillMatch = matchedTeach.length > 0 || matchedLearn.length > 0;

            return (
              <div
                key={student.id}
                className={`bg-white rounded-3xl border transition-all p-5 sm:p-6 flex flex-col justify-between group ${
                  hasSkillMatch
                    ? 'border-indigo-300 ring-2 ring-indigo-500/10 shadow-md'
                    : 'border-slate-200/80 hover:border-indigo-300 hover:shadow-lg'
                }`}
              >
                <div>
                  {/* Highlight Banner if matching search query */}
                  {searchTerm.trim() && matchedTeach.length > 0 && (
                    <div className="mb-3.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 text-white text-xs font-bold flex items-center justify-between shadow-xs">
                      <div className="flex items-center gap-1.5 truncate">
                        <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        <span className="truncate">Teaches: {matchedTeach.join(', ')}</span>
                      </div>
                      <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-md font-semibold shrink-0">
                        {student.skillLevel}
                      </span>
                    </div>
                  )}

                  {searchTerm.trim() && matchedTeach.length === 0 && matchedLearn.length > 0 && (
                    <div className="mb-3.5 px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-bold flex items-center justify-between shadow-xs">
                      <div className="flex items-center gap-1.5 truncate">
                        <Tag className="w-3.5 h-3.5 text-white shrink-0" />
                        <span className="truncate">Wants to Learn: {matchedLearn.join(', ')}</span>
                      </div>
                      <span className="text-[10px] bg-black/15 px-2 py-0.5 rounded-md font-semibold shrink-0">
                        Swap Peer
                      </span>
                    </div>
                  )}

                  {/* Top row: Avatar, Info & Match badge */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div
                      onClick={() => onOpenStudentProfile(student)}
                      className="flex items-center gap-3 cursor-pointer"
                    >
                      <div className="relative">
                        <img
                          src={student.avatar}
                          alt={student.name}
                          className="w-13 h-13 rounded-2xl object-cover ring-2 ring-slate-100 group-hover:scale-105 transition-transform bg-slate-100"
                        />
                        <span
                          className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full ring-2 ring-white ${
                            student.status === 'online'
                              ? 'bg-emerald-500'
                              : student.status === 'busy'
                              ? 'bg-amber-500'
                              : 'bg-slate-400'
                          }`}
                        />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm sm:text-base group-hover:text-indigo-600 transition-colors">
                          {student.name}
                        </h3>
                        {student.rollNumber && (
                          <div className="flex items-center gap-1 text-[11px] font-mono font-bold text-indigo-700">
                            <Hash className="w-3 h-3 text-indigo-500" />
                            <span>{student.rollNumber}</span>
                          </div>
                        )}
                        <p className="text-[11px] text-slate-500 line-clamp-1">{student.college}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold shadow-xs">
                        <Sparkles className="w-3 h-3 text-indigo-500" />
                        <span>{matchScore}% Match</span>
                      </div>
                      <div className="flex items-center justify-end gap-1 text-[11px] text-amber-500 font-bold mt-1">
                        <Star className="w-3 h-3 fill-amber-400" />
                        <span>{student.rating}</span>
                        <span className="text-slate-400 font-normal">({student.reviewsCount})</span>
                      </div>
                    </div>
                  </div>

                  {/* Short Bio */}
                  <p className="text-xs text-slate-600 line-clamp-2 mb-3 leading-relaxed">
                    {student.bio}
                  </p>

                  {/* Preferred Learning Formats */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-4">
                    {getStudentFormats(student).slice(0, 3).map((fmt) => {
                      const conf = getFormatConfig(fmt);
                      return (
                        <span
                          key={fmt}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${conf.badgeColor}`}
                          title={`Accepts ${conf.name} (${conf.recommendedDuration})`}
                        >
                          {getFormatIcon(conf.iconName)}
                          <span>{conf.shortLabel}</span>
                        </span>
                      );
                    })}
                  </div>

                  {/* Skills Section (Interactive Clickable Badges!) */}
                  <div className="space-y-2.5 mb-5 text-xs">
                    {/* Skills Offered / Teaches */}
                    <div>
                      <span className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Can Teach ({student.skillLevel}):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(student.teachSkills || []).map((skill) => {
                          const isMatch = searchTerm.trim() && isSkillMatching(skill, searchTerm);
                          return (
                            <button
                              key={skill}
                              onClick={() => setSearchTerm(skill)}
                              title={`Find peers with skill: ${skill}`}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer inline-flex items-center gap-1 ${
                                isMatch
                                  ? 'bg-indigo-600 text-white ring-2 ring-indigo-300 shadow-xs'
                                  : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100/80'
                              }`}
                            >
                              {isMatch && <CheckCircle2 className="w-3 h-3 text-amber-300 shrink-0" />}
                              <span>{skill}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Skills Wanted / Learns */}
                    <div>
                      <span className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Wants to Learn:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(student.learnSkills || []).map((skill) => {
                          const isMatch = searchTerm.trim() && isSkillMatching(skill, searchTerm);
                          return (
                            <button
                              key={skill}
                              onClick={() => setSearchTerm(skill)}
                              title={`Find peers who want to learn: ${skill}`}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer inline-flex items-center gap-1 ${
                                isMatch
                                  ? 'bg-amber-100 text-amber-900 border border-amber-300 font-bold ring-2 ring-amber-200 shadow-xs'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                              }`}
                            >
                              {isMatch && <Tag className="w-3 h-3 text-amber-700 shrink-0" />}
                              <span>{skill}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Card Actions: Connect / Request Exchange & Profile */}
                <div className="pt-4 border-t border-slate-100 flex items-center gap-2">
                  <button
                    onClick={() => onOpenStudentProfile(student)}
                    className="flex-1 py-2.5 px-3 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs rounded-xl border border-slate-200 transition-colors text-center cursor-pointer"
                  >
                    View Profile
                  </button>

                  <button
                    onClick={() => onRequestExchange(student)}
                    className="flex-1 py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-md shadow-indigo-200 hover:shadow-indigo-300 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Request Swap</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
