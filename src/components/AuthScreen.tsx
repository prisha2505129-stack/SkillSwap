import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  GraduationCap,
  User as UserIcon,
  Building2,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Hash,
  BookOpen,
  LogOut,
  Plus,
  X,
  ShieldCheck,
} from 'lucide-react';
import { SkillCategory, SkillLevel, UserProfile } from '../types';
import { signInWithGoogle, signOutUser } from '../firebase';
import { SREC_STUDENTS } from '../data/srecStudents';
import { buildDetailedSkills, defaultAvatarForName } from '../services/firestoreService';

interface AuthScreenProps {
  firebaseUser: User | null;
  needsProfileSetup: boolean;
  onCompleteProfile: (profile: UserProfile) => Promise<void>;
  onBack: () => void;
}

const CATEGORIES: SkillCategory[] = [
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

const QUICK_SKILL_SUGGESTIONS = [
  'Python',
  'React',
  'Figma UI/UX',
  'DSA & Algorithms',
  'Public Speaking',
  'Java',
  'Video Editing',
  'Acoustic Guitar',
  'German',
  'SQL',
];

export const AuthScreen: React.FC<AuthScreenProps> = ({
  firebaseUser,
  needsProfileSetup,
  onCompleteProfile,
  onBack,
}) => {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Onboarding Profile State
  const [name, setName] = useState('');
  const [college, setCollege] = useState('Sri Ramakrishna Engineering College (SREC)');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [year, setYear] = useState('2nd Year');
  const [rollNumber, setRollNumber] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [skillLevel, setSkillLevel] = useState<SkillLevel>('Intermediate');
  const [bio, setBio] = useState('');
  const [teachSkills, setTeachSkills] = useState<string[]>(['Python']);
  const [learnSkills, setLearnSkills] = useState<string[]>(['UI/UX in Figma']);
  const [newTeachInput, setNewTeachInput] = useState('');
  const [newLearnInput, setNewLearnInput] = useState('');

  useEffect(() => {
    if (!firebaseUser) return;
    const emailLower = (firebaseUser.email || '').toLowerCase();
    const srecMatch =
      emailLower === 'singaiprisha@gmail.com'
        ? SREC_STUDENTS.find((s) => s.rollNumber === '71812505129')
        : SREC_STUDENTS.find((s) => s.email?.toLowerCase() === emailLower);

    if (srecMatch) {
      setName(srecMatch.name);
      setCollege(srecMatch.college || 'Sri Ramakrishna Engineering College (SREC)');
      setDepartment(srecMatch.department || 'Computer Science & Engineering');
      setYear(srecMatch.year || '2nd Year');
      setRollNumber(srecMatch.rollNumber || '');
      setCategory(srecMatch.category || 'Programming');
      setSkillLevel(srecMatch.skillLevel || 'Intermediate');
      setBio(srecMatch.bio || '');
      if (srecMatch.teachSkills?.length) setTeachSkills(srecMatch.teachSkills.slice(0, 6));
      if (srecMatch.learnSkills?.length) setLearnSkills(srecMatch.learnSkills.slice(0, 6));
    } else {
      setName(firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student');
      setBio('Excited to share my skills and learn new topics with fellow students!');
    }
  }, [firebaseUser]);

  const isInAppBrowser =
    typeof navigator !== 'undefined' &&
    /FBAN|FBAV|Instagram|Line|MicroMessenger|WhatsApp|; wv\)/i.test(navigator.userAgent);

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user') {
        setError('Sign-in window was closed. Please tap Continue with Google again.');
      } else if (err?.code === 'auth/popup-blocked') {
        setError('Popup was blocked by your browser. Please allow popups or open in Chrome/Safari and try again.');
      } else if (err?.code === 'auth/unauthorized-domain') {
        setError('This domain is not yet authorized in Firebase Authentication. Add this app domain in Firebase Console -> Authentication -> Settings -> Authorized domains.');
      } else {
        setError(err?.message || 'Google Sign-In failed. Please try again.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleAddSkill = (type: 'teach' | 'learn', rawSkill?: string) => {
    const val = (rawSkill ?? (type === 'teach' ? newTeachInput : newLearnInput)).trim();
    if (!val) return;
    if (type === 'teach') {
      if (!teachSkills.includes(val) && teachSkills.length < 12) {
        setTeachSkills([...teachSkills, val.slice(0, 100)]);
      }
      if (!rawSkill) setNewTeachInput('');
    } else {
      if (!learnSkills.includes(val) && learnSkills.length < 12) {
        setLearnSkills([...learnSkills, val.slice(0, 100)]);
      }
      if (!rawSkill) setNewLearnInput('');
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    if (!name.trim() || !college.trim()) {
      setError('Please enter your name and college.');
      return;
    }
    if (teachSkills.length === 0 || learnSkills.length === 0) {
      setError('Please add at least one skill to teach and one skill to learn.');
      return;
    }

    setError(null);
    setIsSavingProfile(true);
    try {
      const cleanName = name.trim().slice(0, 100);
      const profile: UserProfile = {
        id: firebaseUser.uid,
        name: cleanName,
        email: firebaseUser.email || '',
        college: college.trim().slice(0, 160),
        department: department.trim().slice(0, 100),
        year: year.trim().slice(0, 60),
        avatar: firebaseUser.photoURL || defaultAvatarForName(cleanName),
        bio: bio.trim().slice(0, 500) || 'Peer learner on SkillSwap.',
        points: 100,
        skillsLearned: 0,
        studentsHelped: 0,
        learningHours: 0,
        streakDays: 1,
        rating: 5.0,
        availability: 'Weekday evenings & weekends',
        rollNumber: rollNumber.trim().slice(0, 40),
        category,
        skillLevel,
        teachSkills,
        learnSkills,
        preferredFormats: ['Online', 'Pair Programming', 'In person'],
        preferredVenueOrTool: 'Google Meet & Campus Library',
        preferredPace: 'Flexible Weekly Sessions',
        preferredDuration: '45-60 mins (Standard)',
        learningStyle: 'Hands-on Practice & Live Coding',
        profileCompleted: true,
        detailedSkills: buildDetailedSkills(teachSkills, learnSkills, category, skillLevel),
        settings: {
          notifications: { requests: true, sessions: true, community: true },
          privacy: { publicProfile: true, allowDirectChat: true, showOnlineStatus: true },
        },
      };

      await onCompleteProfile(profile);
    } catch (err: any) {
      setError(err?.message || 'Could not save profile. Please try again.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-indigo-50/80 via-white to-slate-50 flex flex-col justify-center p-4 sm:p-6">
      <div className="w-full max-w-xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-700 hover:text-slate-900 transition-colors bg-white border border-slate-200 px-3.5 py-2 rounded-xl shadow-2xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          {firebaseUser && (
            <button
              type="button"
              onClick={() => signOutUser()}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-rose-600 bg-white border border-slate-200 px-3 py-2 rounded-xl shadow-2xs cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Switch Google Account</span>
            </button>
          )}
        </div>

        <div className="bg-white rounded-3xl shadow-xl shadow-slate-300/40 border border-slate-200/90 p-6 sm:p-8">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-black text-indigo-800 mb-3">
              <GraduationCap className="w-4 h-4 text-indigo-600" />
              <span>SkillSwap Student Network</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {firebaseUser && needsProfileSetup
                ? 'Complete Your Student Profile'
                : 'Sign In to Connect Live'}
            </h2>
            <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1.5 max-w-md mx-auto">
              {firebaseUser && needsProfileSetup
                ? 'Set up your skills so real classmates on other devices can find you and send swap requests.'
                : 'Sign in with Google to exchange skills, send live requests, and message real peers across devices.'}
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {error}
            </div>
          )}

          {!firebaseUser ? (
            <div className="space-y-5">
              {isInAppBrowser && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                  <p className="font-bold">Opened inside an in-app browser</p>
                  <p className="mt-0.5 text-[11px] text-amber-800">
                    For smooth Google Sign-In and mobile app installation, tap the menu (<strong>⋮</strong> or <strong>Share</strong>) and select <strong>Open in Chrome</strong> or <strong>Open in Safari</strong>.
                  </p>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-2 text-xs text-slate-700">
                <div className="flex items-center gap-2 font-bold text-indigo-900">
                  <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Real Multi-User Accounts</span>
                </div>
                <p className="leading-relaxed text-slate-600">
                  Requests and WhatsApp-style chats sync live via cloud database. Sign in with Google on your phone or computer to connect with peers in real time.
                </p>
              </div>

              <button
                type="button"
                disabled={isSigningIn}
                onClick={handleGoogleSignIn}
                className="w-full py-3.5 px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-3 cursor-pointer"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                </svg>
                <span>{isSigningIn ? 'Opening Google Sign-In...' : 'Continue with Google'}</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              {/* Signed-in identity badge */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs">
                <img
                  src={firebaseUser.photoURL || defaultAvatarForName(name)}
                  alt={name}
                  className="w-10 h-10 rounded-full object-cover border border-white shadow-2xs"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-emerald-950 truncate">
                    Signed in as {firebaseUser.email}
                  </p>
                  <p className="text-[11px] text-emerald-700">
                    Your email stays private and is never shown publicly.
                  </p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      maxLength={100}
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Roll Number (Optional, Private)
                  </label>
                  <div className="relative">
                    <Hash className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      maxLength={40}
                      placeholder="e.g. 71812505129"
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    College / Campus <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      required
                      maxLength={160}
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Year & Department
                  </label>
                  <input
                    type="text"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    maxLength={60}
                    placeholder="e.g. 2nd Year • CSE"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Primary Skill Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SkillCategory)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Proficiency Level
                  </label>
                  <select
                    value={skillLevel}
                    onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              {/* Teach Skills */}
              <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-2">
                <label className="block text-xs font-bold text-indigo-950 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Skills You Can Teach Peers</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {teachSkills.map((sk) => (
                    <span
                      key={sk}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-700 text-xs font-bold"
                    >
                      <span>{sk}</span>
                      <button
                        type="button"
                        onClick={() => setTeachSkills(teachSkills.filter((x) => x !== sk))}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTeachInput}
                    onChange={(e) => setNewTeachInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill('teach');
                      }
                    }}
                    placeholder="Add a skill you can teach (e.g. React, Guitar)"
                    className="flex-1 px-3 py-2 bg-white border border-indigo-200 rounded-xl text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSkill('teach')}
                    className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Learn Skills */}
              <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-100 space-y-2">
                <label className="block text-xs font-bold text-purple-950 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  <span>Skills You Want to Learn</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {learnSkills.map((sk) => (
                    <span
                      key={sk}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-purple-200 text-purple-700 text-xs font-bold"
                    >
                      <span>{sk}</span>
                      <button
                        type="button"
                        onClick={() => setLearnSkills(learnSkills.filter((x) => x !== sk))}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newLearnInput}
                    onChange={(e) => setNewLearnInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill('learn');
                      }
                    }}
                    placeholder="Add a skill you want to learn (e.g. Figma, Spanish)"
                    className="flex-1 px-3 py-2 bg-white border border-purple-200 rounded-xl text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSkill('learn')}
                    className="px-3 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {QUICK_SKILL_SUGGESTIONS.slice(0, 6).map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => handleAddSkill('learn', sug)}
                      className="px-2 py-0.5 rounded-md bg-white hover:bg-purple-100 border border-purple-100 text-[10px] font-semibold text-purple-700 cursor-pointer"
                    >
                      + {sug}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Short Student Bio
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  maxLength={500}
                  placeholder="Tell peers what you enjoy learning and teaching..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSavingProfile}
                className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-extrabold text-sm shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{isSavingProfile ? 'Saving Profile...' : 'Save Profile & Enter SkillSwap'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
