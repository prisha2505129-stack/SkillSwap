import React, { useState } from 'react';
import {
  User,
  Settings,
  Bell,
  Shield,
  HelpCircle,
  LogOut,
  Edit2,
  CheckCircle2,
  BookOpen,
  Sparkles,
  Camera,
  X,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Award,
  ExternalLink,
  Palette,
  Check,
  Sun,
  Moon,
  Video,
  MapPin,
  Code,
  Rocket,
  Zap,
  Laptop,
  Target,
  Clock,
  Link,
  Sliders,
  Smartphone,
  Download,
} from 'lucide-react';
import { UserProfile, AppView, LearningMethod, LearningStyleModality } from '../types';
import { useTheme } from '../context/ThemeContext';
import { MobileAppInstallModal } from './MobileAppInstallModal';
import {
  LEARNING_FORMATS,
  CAMPUS_VENUES,
  ONLINE_TOOLS,
  SESSION_DURATIONS,
  LEARNING_STYLES,
  PACE_FREQUENCIES,
  getFormatConfig,
} from '../data/learningFormats';

interface ProfileSettingsScreenProps {
  currentUser: UserProfile;
  onUpdateUser: (updated: UserProfile) => void;
  onLogout: () => void;
  onNavigate: (view: AppView) => void;
  isIPhoneMode?: boolean;
}

export const ProfileSettingsScreen: React.FC<ProfileSettingsScreenProps> = ({
  currentUser,
  onUpdateUser,
  onLogout,
  onNavigate,
  isIPhoneMode = false,
}) => {
  const { currentTheme, setTheme, availableThemes, themeConfig } = useTheme();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  // Edit Profile form state
  const [editName, setEditName] = useState(currentUser.name);
  const [editCollege, setEditCollege] = useState(currentUser.college);
  const [editYear, setEditYear] = useState(currentUser.year);
  const [editBio, setEditBio] = useState(currentUser.bio);
  const [editAvatar, setEditAvatar] = useState(currentUser.avatar);

  // Settings state with safe fallbacks
  const [notifications, setNotifications] = useState(
    currentUser?.settings?.notifications || {
      requests: true,
      sessions: true,
      community: true,
    }
  );
  const [privacy, setPrivacy] = useState(
    currentUser?.settings?.privacy || {
      publicProfile: true,
      allowDirectChat: true,
      showOnlineStatus: true,
    }
  );
  const [showSavedToast, setShowSavedToast] = useState(false);

  // Preferred Learning Format States
  const [prefFormats, setPrefFormats] = useState<LearningMethod[]>(
    currentUser.preferredFormats || ['Online', 'Pair Programming', 'In person']
  );
  const [prefVenueOrTool, setPrefVenueOrTool] = useState(
    currentUser.preferredVenueOrTool || CAMPUS_VENUES[0]
  );
  const [prefDuration, setPrefDuration] = useState(
    currentUser.preferredDuration || '45-60 mins (Standard)'
  );
  const [prefPace, setPrefPace] = useState(
    currentUser.preferredPace || 'Twice a Week Regular Series'
  );
  const [prefLearningStyle, setPrefLearningStyle] = useState<LearningStyleModality>(
    currentUser.learningStyle || 'Hands-on Practice & Live Coding'
  );

  const handleToggleFormat = (fmt: LearningMethod) => {
    let updated: LearningMethod[];
    if (prefFormats.includes(fmt)) {
      if (prefFormats.length <= 1) return; // Must keep at least one format
      updated = prefFormats.filter((f) => f !== fmt);
    } else {
      updated = [...prefFormats, fmt];
    }
    setPrefFormats(updated);
    onUpdateUser({
      ...currentUser,
      preferredFormats: updated,
      preferredVenueOrTool: prefVenueOrTool,
      preferredDuration: prefDuration,
      preferredPace: prefPace,
      learningStyle: prefLearningStyle,
    });
    triggerSaved();
  };

  const handleSaveLearningPreferences = () => {
    onUpdateUser({
      ...currentUser,
      preferredFormats: prefFormats,
      preferredVenueOrTool: prefVenueOrTool,
      preferredDuration: prefDuration,
      preferredPace: prefPace,
      learningStyle: prefLearningStyle,
    });
    triggerSaved();
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserProfile = {
      ...currentUser,
      name: editName.trim(),
      college: editCollege.trim(),
      year: editYear.trim(),
      bio: editBio.trim(),
      avatar: editAvatar.trim(),
    };
    onUpdateUser(updated);
    setIsEditModalOpen(false);
    triggerSaved();
  };

  const handleToggleNotification = (key: keyof UserProfile['settings']['notifications']) => {
    const updatedNotifs = { ...notifications, [key]: !notifications[key] };
    setNotifications(updatedNotifs);
    onUpdateUser({
      ...currentUser,
      settings: {
        ...currentUser.settings,
        notifications: updatedNotifs,
      },
    });
    triggerSaved();
  };

  const handleTogglePrivacy = (key: keyof UserProfile['settings']['privacy']) => {
    const updatedPrivacy = { ...privacy, [key]: !privacy[key] };
    setPrivacy(updatedPrivacy);
    onUpdateUser({
      ...currentUser,
      settings: {
        ...currentUser.settings,
        privacy: updatedPrivacy,
      },
    });
    triggerSaved();
  };

  const triggerSaved = () => {
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 2000);
  };

  const userSkills = currentUser?.detailedSkills || [];
  const teachSkills = userSkills.filter((s) => s.type === 'teach');
  const learnSkills = userSkills.filter((s) => s.type === 'learn');

  const faqs = [
    {
      q: 'How does SkillSwap work without paying money?',
      a: 'SkillSwap is 100% peer-to-peer! You share a skill you know (e.g., Python, Spanish, or Guitar) and in exchange, your peer teaches you something you want to learn (e.g., Figma, Calculus, or Public Speaking). Mutual knowledge is the currency!',
    },
    {
      q: 'Where do the peer exchange sessions happen?',
      a: 'Sessions can occur in-person on your college campus (e.g. library study rooms, student center) or online via Zoom, Google Meet, or Discord.',
    },
    {
      q: 'What are Skill Points and badges used for?',
      a: 'Skill Points and badges recognize helpful student peers, active tutoring, and consistent learning streaks on our campus community board.',
    },
    {
      q: 'What should I do if a student partner cancels or does not show up?',
      a: 'You can reschedule via the session notes or cancel the exchange anytime from the Exchanges screen. Our peer community code of conduct emphasizes respect and punctuality.',
    },
  ];

  return (
    <div className={`${isIPhoneMode ? 'px-3.5 sm:px-4 py-4 space-y-5' : 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8'} pb-24 lg:pb-12`}>
      {/* Header */}
      <div className={`flex ${isIPhoneMode ? 'flex-col' : 'flex-col sm:flex-row sm:items-center'} justify-between gap-3 sm:gap-4`}>
        <div>
          <h1 className={`${isIPhoneMode ? 'text-2xl' : 'text-2xl sm:text-3xl'} font-extrabold text-slate-900 tracking-tight`}>
            Profile & Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage your student bio, exchange preferences, notification alerts, and privacy.
          </p>
        </div>

        {showSavedToast && (
          <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5 self-start sm:self-auto bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
            <CheckCircle2 className="w-4 h-4" />
            Preferences Saved!
          </span>
        )}
      </div>

      {/* Profile Overview Card */}
      <div className={`bg-white rounded-3xl ${isIPhoneMode ? 'p-5' : 'p-6 sm:p-8'} border border-slate-200/80 shadow-xs relative`}>
        <div className={`flex ${isIPhoneMode ? 'flex-col' : 'flex-col sm:flex-row'} items-start ${isIPhoneMode ? '' : 'sm:items-center'} justify-between gap-4 sm:gap-6 pb-6 border-b border-slate-100`}>
          <div className="flex items-center gap-3.5 sm:gap-4">
            <div className="relative shrink-0">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl object-cover ring-4 ring-indigo-50 shadow-sm"
              />
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="absolute -bottom-1 -right-1 p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs transition-colors cursor-pointer"
                title="Change Photo"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 truncate">{currentUser.name}</h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                  ⭐ {currentUser.rating}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 font-medium truncate">{currentUser.college}</p>
              <p className="text-xs text-slate-400">{currentUser.year}</p>
            </div>
          </div>

          <button
            onClick={() => setIsEditModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shrink-0"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </button>
        </div>

        {/* Bio */}
        <div className="py-4 border-b border-slate-100">
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
            {currentUser.bio}
          </p>
        </div>

        {/* Skills Summary Grid */}
        <div className={`grid ${isIPhoneMode ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'} gap-4 pt-4`}>
          <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                Teaching ({teachSkills.length})
              </span>
              <button
                onClick={() => onNavigate('my-skills')}
                className="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
              >
                Edit
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {teachSkills.map((sk) => (
                <span
                  key={sk.id}
                  className="px-2.5 py-1 rounded-lg bg-white text-indigo-800 text-xs font-semibold shadow-2xs border border-indigo-100"
                >
                  {sk.name}
                </span>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-purple-900 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                Learning Goals ({learnSkills.length})
              </span>
              <button
                onClick={() => onNavigate('my-skills')}
                className="text-[11px] font-bold text-purple-600 hover:underline cursor-pointer"
              >
                Edit
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {learnSkills.map((sk) => (
                <span
                  key={sk.id}
                  className="px-2.5 py-1 rounded-lg bg-white text-purple-800 text-xs font-semibold shadow-2xs border border-purple-100"
                >
                  {sk.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Appearance & Campus Themes */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-2xs">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Appearance & Themes</h3>
              <p className="text-xs text-slate-500">Choose your favorite campus palette or switch to dark mode</p>
            </div>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 self-start sm:self-auto border border-indigo-100 flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full ring-1 ring-white"
              style={{ backgroundColor: themeConfig.primaryColor }}
            />
            <span>Active: {themeConfig.name}</span>
          </span>
        </div>

        <div className={`grid ${isIPhoneMode ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'} gap-3.5`}>
          {availableThemes.map((theme) => {
            const isSelected = currentTheme === theme.id;
            return (
              <button
                key={theme.id}
                onClick={() => setTheme(theme.id)}
                className={`flex flex-col text-left p-4 rounded-2xl border-2 transition-all cursor-pointer relative group ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/40 shadow-xs ring-2 ring-indigo-600/20'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {isSelected && (
                  <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}

                <div className="flex items-center gap-2 mb-2.5">
                  <span
                    className="w-4 h-4 rounded-full ring-2 ring-white shadow-xs"
                    style={{ backgroundColor: theme.primaryColor }}
                  />
                  <div className={`h-2 flex-1 rounded-full bg-gradient-to-r ${theme.gradientClass}`} />
                  {theme.isDark ? (
                    <Moon className="w-3.5 h-3.5 text-slate-400" />
                  ) : (
                    <Sun className="w-3.5 h-3.5 text-amber-500" />
                  )}
                </div>

                <div className="flex items-center gap-1.5 mb-1">
                  <span className="font-bold text-xs sm:text-sm text-slate-900">{theme.name}</span>
                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                    {theme.badge}
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 leading-snug">{theme.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preferred Learning Formats & Study Habits */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-2xs">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                Preferred Learning Formats & Study Habits
              </h3>
              <p className="text-xs text-slate-500">
                Choose how you prefer to learn and teach. Peers will see these preferences when proposing exchanges.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSaveLearningPreferences}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Save Preferences</span>
          </button>
        </div>

        {/* Formats Multi-Select Grid */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
            Accepted Learning Formats ({prefFormats.length} selected):
          </label>
          <div className={`grid ${isIPhoneMode ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'} gap-3 sm:gap-3.5`}>
            {LEARNING_FORMATS.map((fmt) => {
              const isSelected = prefFormats.includes(fmt.id);
              return (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => handleToggleFormat(fmt.id)}
                  className={`p-4 sm:p-5 rounded-2xl border-2 text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/40 shadow-xs ring-2 ring-indigo-500/10'
                      : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-xl border ${fmt.badgeColor}`}>
                        {fmt.shortLabel}
                      </span>
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
                          isSelected
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                            : 'border-slate-300 bg-white text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    </div>
                    <h4 className="font-extrabold text-sm text-slate-900 mb-1">{fmt.name}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed font-normal">{fmt.description}</p>
                  </div>

                  <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                    <span>
                      Duration: <strong className="text-slate-700 font-bold">{fmt.recommendedDuration}</strong>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-bold text-[11px] ${
                        isSelected
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {isSelected ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detailed Collaboration Preferences Form */}
        <div className={`grid ${isIPhoneMode ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-4 pt-2`}>
          {/* Default Campus Venue */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span>Default Campus Meeting Spot:</span>
            </label>
            <select
              value={prefVenueOrTool}
              onChange={(e) => {
                setPrefVenueOrTool(e.target.value);
                onUpdateUser({ ...currentUser, preferredVenueOrTool: e.target.value });
              }}
              className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
            >
              {CAMPUS_VENUES.map((venue) => (
                <option key={venue} value={venue}>
                  {venue}
                </option>
              ))}
            </select>
            <span className="text-[10px] text-slate-400 block">
              Suggested automatically when you accept or propose in-person exchanges.
            </span>
          </div>

          {/* Learning Style Modality */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-purple-600" />
              <span>Preferred Learning Style:</span>
            </label>
            <select
              value={prefLearningStyle}
              onChange={(e) => {
                const val = e.target.value as LearningStyleModality;
                setPrefLearningStyle(val);
                onUpdateUser({ ...currentUser, learningStyle: val });
              }}
              className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
            >
              {LEARNING_STYLES.map((style) => (
                <option key={style.id} value={style.id}>
                  {style.label} — {style.desc}
                </option>
              ))}
            </select>
            <span className="text-[10px] text-slate-400 block">
              Helps match you with peers who teach using your ideal communication style.
            </span>
          </div>

          {/* Session Duration */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-600" />
              <span>Target Session Duration:</span>
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {SESSION_DURATIONS.map((dur) => (
                <button
                  key={dur.id}
                  type="button"
                  onClick={() => {
                    setPrefDuration(dur.id);
                    onUpdateUser({ ...currentUser, preferredDuration: dur.id });
                  }}
                  className={`px-2.5 py-2 rounded-xl text-xs font-medium border text-center transition-all cursor-pointer ${
                    prefDuration === dur.id
                      ? 'bg-indigo-600 border-indigo-600 text-white font-bold shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {dur.label}
                </button>
              ))}
            </div>
          </div>

          {/* Study Pace & Frequency */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-blue-600" />
              <span>Weekly Exchange Frequency:</span>
            </label>
            <select
              value={prefPace}
              onChange={(e) => {
                setPrefPace(e.target.value);
                onUpdateUser({ ...currentUser, preferredPace: e.target.value });
              }}
              className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
            >
              {PACE_FREQUENCIES.map((pace) => (
                <option key={pace} value={pace}>
                  {pace}
                </option>
              ))}
            </select>
            <span className="text-[10px] text-slate-400 block">
              Informs peers whether you prefer quick one-offs or consistent weekly tutoring.
            </span>
          </div>
        </div>
      </div>

      {/* Notifications & Privacy Settings */}
      <div className={`grid ${isIPhoneMode ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-6`}>
        {/* Notifications */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
            <Bell className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900 text-base">Notification Preferences</h3>
          </div>

          <div className="space-y-3">
            {[
              {
                id: 'requests' as const,
                title: 'New Skill Requests',
                desc: 'Alert me when someone sends an exchange proposal.',
              },
              {
                id: 'sessions' as const,
                title: 'Session Reminders',
                desc: 'Remind me 1 hour before scheduled peer meetings.',
              },
              {
                id: 'community' as const,
                title: 'Community Milestones',
                desc: 'Notify when I earn points or level up my badges.',
              },
            ].map((item) => (
              <div
                key={item.id}
                onClick={() => handleToggleNotification(item.id)}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/80 transition-colors cursor-pointer"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{item.title}</h4>
                  <p className="text-[11px] text-slate-500">{item.desc}</p>
                </div>
                <div
                  className={`w-10 h-6 rounded-full transition-colors relative p-0.5 ${
                    notifications[item.id] ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      notifications[item.id] ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Privacy & Safety */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
            <Shield className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900 text-base">Privacy & Safety</h3>
          </div>

          <div className="space-y-3">
            {[
              {
                id: 'publicProfile' as const,
                title: 'Public Campus Profile',
                desc: 'Allow verified students from partner universities to find you.',
              },
              {
                id: 'allowDirectChat' as const,
                title: 'Direct Peer Messaging',
                desc: 'Enable exchange partners to message you in session workspaces.',
              },
              {
                id: 'showOnlineStatus' as const,
                title: 'Show Online Status',
                desc: 'Display green active badge when you are on SkillSwap.',
              },
            ].map((item) => (
              <div
                key={item.id}
                onClick={() => handleTogglePrivacy(item.id)}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/80 transition-colors cursor-pointer"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{item.title}</h4>
                  <p className="text-[11px] text-slate-500">{item.desc}</p>
                </div>
                <div
                  className={`w-10 h-6 rounded-full transition-colors relative p-0.5 ${
                    privacy[item.id] ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      privacy[item.id] ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Help & Support, Mobile App & Logout Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => setIsAppModalOpen(true)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold hover:bg-indigo-100 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
          >
            <Smartphone className="w-4 h-4 text-indigo-600" />
            <span>📱 Install Mobile App / Play Store</span>
          </button>

          <button
            onClick={() => setIsHelpModalOpen(true)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-indigo-600" />
            <span>Help Center & Guidelines</span>
          </button>
        </div>

        <button
          onClick={onLogout}
          className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4 text-red-600" />
          <span>Sign Out of SkillSwap</span>
        </button>
      </div>

      {/* Mobile App & Google Play Store Modal */}
      <MobileAppInstallModal
        isOpen={isAppModalOpen}
        onClose={() => setIsAppModalOpen(false)}
      />

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <h3 className="text-lg font-bold text-slate-900">Edit Student Profile</h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">College Campus</label>
                <input
                  type="text"
                  value={editCollege}
                  onChange={(e) => setEditCollege(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Academic Year & Major</label>
                <input
                  type="text"
                  value={editYear}
                  onChange={(e) => setEditYear(e.target.value)}
                  placeholder="e.g. Sophomore • Computer Science"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Avatar Image URL</label>
                <input
                  type="url"
                  value={editAvatar}
                  onChange={(e) => setEditAvatar(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Bio & Teaching Style</label>
                <textarea
                  rows={3}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none font-normal"
                  required
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Help Center & Guidelines Modal */}
      {isHelpModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-slate-900">SkillSwap Help & FAQ</h3>
              </div>
              <button
                onClick={() => setIsHelpModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="border border-slate-200/80 rounded-2xl overflow-hidden transition-all"
                >
                  <button
                    onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                    className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100 text-left flex items-center justify-between gap-3 text-xs font-bold text-slate-800 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {activeFaq === idx ? (
                      <ChevronUp className="w-4 h-4 text-indigo-600 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                  {activeFaq === idx && (
                    <div className="px-4 py-3 text-xs text-slate-600 bg-white leading-relaxed border-t border-slate-100">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-900">
              <p className="font-bold mb-1">Campus Safety & Mutual Respect Policy</p>
              <p className="text-indigo-700 leading-relaxed">
                For in-person swaps, we recommend open public campus spaces like university libraries, study lounges, or campus coffee shops.
              </p>
            </div>

            <div className="mt-5 text-right">
              <button
                onClick={() => setIsHelpModalOpen(false)}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                Close Help Center
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
