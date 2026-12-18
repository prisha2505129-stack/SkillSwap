import React, { useState, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Video,
  Users,
  MessageCircle,
  ArrowRight,
  ExternalLink,
  Sparkles,
  BookOpen,
  CheckCircle2,
  CalendarPlus,
  Share2,
  MapPin,
  Flame,
  LayoutGrid,
  ListOrdered,
  Filter,
  Copy,
  Check,
  Code,
  X,
} from 'lucide-react';
import { ExchangeSession, AppView, LearningMethod, UserProfile } from '../types';
import {
  getWeeklyCommitment,
  generateGoogleCalendarUrl,
  downloadIcsFile,
  DaySchedule,
  getSessionDurationMinutes,
} from '../utils/calendarUtils';
import { playSound } from '../utils/audioEffects';
import { getSessionPartnerDetails } from '../utils/userFilter';
import { resolveGoogleMeetUrl } from '../utils/googleMeetUtils';

interface ExchangesCalendarViewProps {
  sessions: ExchangeSession[];
  currentUser?: UserProfile;
  onOpenSession: (session: ExchangeSession) => void;
  onNavigate: (view: AppView) => void;
  isIPhoneMode?: boolean;
}

export const ExchangesCalendarView: React.FC<ExchangesCalendarViewProps> = ({
  sessions,
  currentUser,
  onOpenSession,
  onNavigate,
  isIPhoneMode = false,
}) => {
  const [weekOffset, setWeekOffset] = useState<number>(0);
  const [selectedDayString, setSelectedDayString] = useState<string | null>(null);
  const [formatFilter, setFormatFilter] = useState<'all' | LearningMethod>('all');
  const [calendarDisplayMode, setCalendarDisplayMode] = useState<'agenda' | 'grid'>('agenda');
  const [activeQuickSession, setActiveQuickSession] = useState<ExchangeSession | null>(null);
  const [copiedMeetId, setCopiedMeetId] = useState<string | null>(null);

  const getPartner = (s: ExchangeSession) => {
    if (!currentUser) {
      return {
        peerName: s.partnerName,
        peerAvatar: s.partnerAvatar,
        peerCollege: s.partnerCollege,
        myLearningSkill: s.skillLearning,
        myTeachingSkill: s.skillSharing,
      };
    }
    return getSessionPartnerDetails(s, currentUser);
  };

  // Compute weekly commitment metrics
  const commitment = useMemo(() => {
    return getWeeklyCommitment(sessions, weekOffset);
  }, [sessions, weekOffset]);

  // If no day is explicitly selected, default to Today if in current week, else Monday of that week
  const activeDaySchedule: DaySchedule | undefined = useMemo(() => {
    if (selectedDayString) {
      const found = commitment.days.find((d) => d.dateString === selectedDayString);
      if (found) return found;
    }
    const todayMatch = commitment.days.find((d) => d.isToday);
    if (todayMatch) return todayMatch;
    return commitment.days[0];
  }, [selectedDayString, commitment.days]);

  const handlePrevWeek = () => {
    playSound('click');
    setWeekOffset((prev) => prev - 1);
  };

  const handleNextWeek = () => {
    playSound('click');
    setWeekOffset((prev) => prev + 1);
  };

  const handleTodayWeek = () => {
    playSound('click');
    setWeekOffset(0);
    const today = commitment.days.find((d) => d.isToday);
    if (today) setSelectedDayString(today.dateString);
  };

  const getFormatBadge = (method: LearningMethod) => {
    switch (method) {
      case 'Online':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80">
            <Video className="w-3.5 h-3.5" />
            <span>Online Meet</span>
          </span>
        );
      case 'In person':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200/80">
            <Users className="w-3.5 h-3.5" />
            <span>In Person</span>
          </span>
        );
      case 'Chat':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Chat Exchange</span>
          </span>
        );
    }
  };

  // Filter sessions based on format
  const filterSessions = (list: ExchangeSession[]) => {
    if (formatFilter === 'all') return list;
    return list.filter((s) => s.method === formatFilter);
  };

  return (
    <div className="space-y-6">
      {/* =================================================================== */}
      {/* 1. WEEKLY COMMITMENT SUMMARY & AT-A-GLANCE METRICS                  */}
      {/* =================================================================== */}
      <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-5 sm:p-7 shadow-xl border border-indigo-800/40 relative overflow-hidden">
        {/* Subtle Decorative Ambient Ring */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className={`relative z-10 flex ${isIPhoneMode ? 'flex-col' : 'flex-col lg:flex-row lg:items-center'} justify-between gap-5 sm:gap-6`}>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                <Flame className="w-3 h-3 fill-amber-300" />
                Weekly Commitment Glance
              </span>
              {weekOffset === 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Current Week
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <span>{commitment.weekLabel}</span>
            </h2>

            <p className="text-xs sm:text-sm text-indigo-200/80 max-w-xl leading-relaxed">
              Maintain reciprocal campus knowledge exchange. Balance teaching hours with skill mastery to keep your SREC peer ranking high.
            </p>
          </div>

          {/* KPI Badges Matrix */}
          <div className={`grid ${isIPhoneMode ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'} gap-2.5 sm:gap-3 self-stretch lg:self-auto`}>
            {/* Total Commitment Hours */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 flex flex-col justify-between">
              <div className="flex items-center justify-between text-indigo-200 text-xs font-medium mb-1">
                <span>Commitment</span>
                <Clock className="w-3.5 h-3.5 text-amber-300" />
              </div>
              <div className="text-2xl font-black text-white">
                {commitment.totalHours}
                <span className="text-xs font-semibold text-indigo-200 ml-1">hrs</span>
              </div>
              <span className="text-[10px] text-indigo-300 font-medium mt-0.5">
                {commitment.totalMinutes} min scheduled
              </span>
            </div>

            {/* Scheduled Sessions */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 flex flex-col justify-between">
              <div className="flex items-center justify-between text-indigo-200 text-xs font-medium mb-1">
                <span>Sessions</span>
                <CalendarIcon className="w-3.5 h-3.5 text-indigo-300" />
              </div>
              <div className="text-2xl font-black text-white">
                {commitment.sessionsCount}
              </div>
              <span className="text-[10px] text-indigo-300 font-medium mt-0.5">
                {commitment.inPersonCount} in-person • {commitment.onlineCount} online
              </span>
            </div>

            {/* Learning Hours */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 flex flex-col justify-between">
              <div className="flex items-center justify-between text-indigo-200 text-xs font-medium mb-1">
                <span>Learning</span>
                <BookOpen className="w-3.5 h-3.5 text-blue-300" />
              </div>
              <div className="text-2xl font-black text-white">
                {commitment.learningHours}
                <span className="text-xs font-semibold text-indigo-200 ml-1">hrs</span>
              </div>
              <span className="text-[10px] text-blue-200 font-medium mt-0.5">
                absorbing skills
              </span>
            </div>

            {/* Teaching Hours */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 flex flex-col justify-between">
              <div className="flex items-center justify-between text-indigo-200 text-xs font-medium mb-1">
                <span>Teaching</span>
                <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              </div>
              <div className="text-2xl font-black text-white">
                {commitment.teachingHours}
                <span className="text-xs font-semibold text-indigo-200 ml-1">hrs</span>
              </div>
              <span className="text-[10px] text-emerald-200 font-medium mt-0.5">
                mentoring peers
              </span>
            </div>
          </div>
        </div>

        {/* Next Scheduled Session Banner if available */}
        {commitment.nextSession && (() => {
          const nextPartner = getPartner(commitment.nextSession);
          const meetUrl = resolveGoogleMeetUrl(commitment.nextSession.locationOrLink, commitment.nextSession.id);
          const isCopied = copiedMeetId === commitment.nextSession.id;
          return (
            <div className="mt-5 pt-4 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white/5 -mx-2 px-4 py-3 rounded-2xl">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <img
                    src={nextPartner.peerAvatar}
                    alt={nextPartner.peerName}
                    className="w-10 h-10 rounded-xl object-cover ring-2 ring-amber-400"
                  />
                  <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-slate-900" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white flex items-center gap-1.5 flex-wrap">
                    <span className="text-amber-300">Upcoming Session:</span>
                    <span>{nextPartner.peerName}</span>
                    <span className="text-indigo-300 font-normal">({commitment.nextSession.scheduledDate})</span>
                  </p>
                  <p className="text-[11px] text-indigo-200/90 truncate max-w-md">
                    {nextPartner.myLearningSkill} ↔ {nextPartner.myTeachingSkill} • {commitment.nextSession.scheduledTime}
                  </p>
                  {/* Google Meet Link Indicator */}
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30 truncate max-w-[200px] select-all">
                      {meetUrl}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click');
                        navigator.clipboard.writeText(meetUrl);
                        setCopiedMeetId(commitment.nextSession!.id);
                        setTimeout(() => setCopiedMeetId(null), 2000);
                      }}
                      className="text-[10px] text-indigo-200 hover:text-white flex items-center gap-1 cursor-pointer bg-white/10 px-2 py-0.5 rounded hover:bg-white/20 transition-colors"
                      title="Copy Google Meet Link"
                    >
                      {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{isCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={meetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    playSound('meet-join');
                  }}
                  className="px-3.5 py-2 bg-[#1a73e8] hover:bg-[#1b66c9] text-white font-bold text-xs rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer no-underline"
                  title="Open official Google Meet in real new tab (meet.google.com)"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Join Google Meet</span>
                </a>

                <button
                  onClick={() => onOpenSession(commitment.nextSession!)}
                  className="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer"
                  title="Open Pair Code & Whiteboard Workspace"
                >
                  <Code className="w-3.5 h-3.5 text-slate-900" />
                  <span>Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })()}
      </div>

      {/* =================================================================== */}
      {/* 2. WEEK CONTROLS, VIEW TOGGLE, & FORMAT FILTER                      */}
      {/* =================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        {/* Week Navigator */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevWeek}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="Previous Week"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={handleTodayWeek}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              weekOffset === 0
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            Today's Week
          </button>

          <button
            onClick={handleNextWeek}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="Next Week"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <span className="text-xs font-bold text-slate-700 ml-1 hidden md:inline">
            {commitment.weekLabel}
          </span>
        </div>

        {/* View Layout & Format Filter */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Format Filter */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl text-xs">
            {(['all', 'Online', 'In person'] as const).map((fmt) => (
              <button
                key={fmt}
                onClick={() => {
                  playSound('click');
                  setFormatFilter(fmt);
                }}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  formatFilter === fmt
                    ? 'bg-white text-indigo-700 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {fmt === 'all' ? 'All Formats' : fmt}
              </button>
            ))}
          </div>

          {/* Mode Switch: Agenda vs Grid */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl text-xs">
            <button
              onClick={() => {
                playSound('click');
                setCalendarDisplayMode('agenda');
              }}
              className={`p-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                calendarDisplayMode === 'agenda'
                  ? 'bg-white text-indigo-700 shadow-xs font-bold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Daily Timeline Agenda"
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Timeline</span>
            </button>
            <button
              onClick={() => {
                playSound('click');
                setCalendarDisplayMode('grid');
              }}
              className={`p-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                calendarDisplayMode === 'grid'
                  ? 'bg-white text-indigo-700 shadow-xs font-bold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
              title="7-Day Visual Grid"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">7-Day Grid</span>
            </button>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 3. INTERACTIVE 7-DAY CALENDAR STRIP                                 */}
      {/* =================================================================== */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {commitment.days.map((day) => {
          const isSelected = activeDaySchedule?.dateString === day.dateString;
          const filteredDaySessions = filterSessions(day.sessions);
          const hasSessions = filteredDaySessions.length > 0;

          return (
            <button
              key={day.dateString}
              onClick={() => {
                playSound('click');
                setSelectedDayString(day.dateString);
              }}
              className={`relative flex flex-col items-center justify-between p-2 sm:p-3 rounded-2xl transition-all cursor-pointer border text-center select-none ${
                isSelected
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-300'
                  : day.isToday
                  ? 'bg-indigo-50/80 text-indigo-950 border-indigo-200 hover:bg-indigo-100/70'
                  : 'bg-white text-slate-700 border-slate-200/80 hover:bg-slate-50'
              }`}
            >
              {/* Day Short Name */}
              <span
                className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider ${
                  isSelected ? 'text-indigo-100' : 'text-slate-500'
                }`}
              >
                {day.dayShort}
              </span>

              {/* Day Number */}
              <span
                className={`text-base sm:text-xl font-black my-1 ${
                  isSelected ? 'text-white' : day.isToday ? 'text-indigo-700' : 'text-slate-800'
                }`}
              >
                {day.dayNumber}
              </span>

              {/* Today Pill or Session Dot Indicator */}
              <div className="min-h-[14px] flex items-center justify-center gap-1">
                {day.isToday && !isSelected && (
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse" />
                )}

                {hasSessions ? (
                  <div className="flex items-center gap-0.5">
                    {filteredDaySessions.map((s, idx) => (
                      <span
                        key={idx}
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected
                            ? 'bg-amber-300'
                            : s.method === 'Online'
                            ? 'bg-blue-500'
                            : s.method === 'In person'
                            ? 'bg-purple-500'
                            : 'bg-emerald-500'
                        }`}
                        title={`${s.partnerName}: ${s.scheduledTime}`}
                      />
                    ))}
                  </div>
                ) : (
                  <span className="text-[9px] opacity-0">-</span>
                )}
              </div>

              {/* Commitment Hours Chip */}
              {day.totalHours > 0 && (
                <span
                  className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-md mt-1 ${
                    isSelected
                      ? 'bg-indigo-700 text-indigo-100'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {day.totalHours}h
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* =================================================================== */}
      {/* 4. CALENDAR BODY: AGENDA VIEW vs 7-DAY GRID                         */}
      {/* =================================================================== */}
      {calendarDisplayMode === 'agenda' ? (
        /* ================== AGENDA TIMELINE VIEW ================== */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-indigo-600" />
              <h3 className="text-base font-extrabold text-slate-900">
                {activeDaySchedule ? (
                  <>
                    <span>{activeDaySchedule.dayName}, {activeDaySchedule.dateString}</span>
                    {activeDaySchedule.isToday && (
                      <span className="ml-2 text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                        Today
                      </span>
                    )}
                  </>
                ) : (
                  'Schedule Breakdown'
                )}
              </h3>
            </div>

            {activeDaySchedule && (
              <span className="text-xs text-slate-500 font-semibold">
                {filterSessions(activeDaySchedule.sessions).length} session(s) • {activeDaySchedule.totalHours} hrs
              </span>
            )}
          </div>

          {/* Sessions List for Selected Day */}
          {activeDaySchedule && filterSessions(activeDaySchedule.sessions).length > 0 ? (
            <div className="space-y-3.5">
              {filterSessions(activeDaySchedule.sessions).map((session) => {
                const duration = getSessionDurationMinutes(session);
                const sPartner = getPartner(session);
                return (
                  <div
                    key={session.id}
                    className="bg-white rounded-3xl border border-slate-200/80 hover:border-indigo-300 hover:shadow-md transition-all p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                  >
                    {/* Left: Time badge & Partner */}
                    <div className="flex items-start gap-4">
                      {/* Time Block */}
                      <div className="w-24 shrink-0 flex flex-col items-center justify-center p-2.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-center">
                        <Clock className="w-4 h-4 text-indigo-600 mb-1" />
                        <span className="text-xs font-black text-indigo-950 whitespace-nowrap">
                          {session.scheduledTime.split('-')[0].trim()}
                        </span>
                        <span className="text-[10px] font-bold text-indigo-600">
                          {duration} min
                        </span>
                      </div>

                      {/* Partner Avatar & Exchange Info */}
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <img
                            src={sPartner.peerAvatar}
                            alt={sPartner.peerName}
                            className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-200"
                          />
                          <span className="font-extrabold text-slate-900 text-sm">
                            {sPartner.peerName}
                          </span>
                          <span className="text-[11px] text-slate-400 hidden sm:inline">• SREC</span>
                          {getFormatBadge(session.method)}
                        </div>

                        {/* Skill Exchange Row */}
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold border border-indigo-100 flex items-center gap-1">
                            <span className="text-[9px] uppercase font-bold text-indigo-500">Learn:</span>
                            <span>{sPartner.myLearningSkill}</span>
                          </span>

                          <span className="text-slate-400">↔</span>

                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold border border-slate-200 flex items-center gap-1">
                            <span className="text-[9px] uppercase font-bold text-slate-500">Teach:</span>
                            <span>{sPartner.myTeachingSkill}</span>
                          </span>
                        </div>

                        {/* Venue or Link */}
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          {session.method === 'Online' ? (
                            <Video className="w-3.5 h-3.5 text-blue-500" />
                          ) : (
                            <MapPin className="w-3.5 h-3.5 text-purple-500" />
                          )}
                          <span className="truncate max-w-sm">{session.locationOrLink}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      {/* Sync to Calendar */}
                      <a
                        href={generateGoogleCalendarUrl(session)}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                        title="Add to Google Calendar"
                      >
                        <CalendarPlus className="w-3.5 h-3.5 text-indigo-600" />
                        <span className="hidden md:inline">Google Cal</span>
                      </a>

                      <button
                        onClick={() => downloadIcsFile(session)}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                        title="Download iCal (.ics) for Apple/Outlook Calendar"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>

                      {session.method === 'Online' && (
                        <button
                          onClick={() => {
                            playSound('meet-join');
                            onOpenSession(session);
                          }}
                          className="px-3.5 py-2 bg-[#1a73e8] hover:bg-[#1b66c9] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Meet</span>
                        </button>
                      )}

                      <button
                        onClick={() => onOpenSession(session)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Workspace</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                <CalendarIcon className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-800">
                No sessions scheduled for this day
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Great open slot for focused prep, homework practice, or reaching out to a peer to lock in a new skill swap!
              </p>
              <button
                onClick={() => onNavigate('discover')}
                className="mt-2 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Find a Swap Partner
              </button>
            </div>
          )}

          {/* Other Scheduled Days in Week Quick Peek */}
          <div className="mt-6 pt-6 border-t border-slate-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Full Week Overview ({commitment.weekLabel})
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {commitment.days
                .filter((d) => filterSessions(d.sessions).length > 0 && d.dateString !== activeDaySchedule?.dateString)
                .map((d) => (
                  <div
                    key={d.dateString}
                    onClick={() => {
                      playSound('click');
                      setSelectedDayString(d.dateString);
                    }}
                    className="p-3.5 rounded-2xl bg-white border border-slate-200/80 hover:border-indigo-300 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-indigo-50 flex flex-col items-center justify-center text-center">
                        <span className="text-[9px] font-bold text-slate-500 uppercase">{d.dayShort}</span>
                        <span className="text-xs font-black text-slate-800">{d.dayNumber}</span>
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-800 group-hover:text-indigo-600">
                          {d.dayName}
                        </span>
                        <p className="text-[11px] text-slate-500">
                          {d.sessions.map((s) => getPartner(s).peerName).join(', ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                        {d.totalHours}h
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : (
        /* ================== 7-DAY VISUAL GRID VIEW ================== */
        <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-6 shadow-xs overflow-x-auto">
          <div className="min-w-[680px]">
            <div className="grid grid-cols-7 gap-2 pb-3 border-b border-slate-200 mb-3">
              {commitment.days.map((day) => (
                <div key={day.dateString} className="text-center">
                  <span className="text-[11px] font-extrabold uppercase text-slate-500 block">
                    {day.dayShort}
                  </span>
                  <span
                    className={`text-sm font-black ${
                      day.isToday ? 'text-indigo-600' : 'text-slate-800'
                    }`}
                  >
                    {day.dayNumber}
                  </span>
                </div>
              ))}
            </div>

            {/* Day columns */}
            <div className="grid grid-cols-7 gap-2 min-h-[360px]">
              {commitment.days.map((day) => {
                const daySessions = filterSessions(day.sessions);
                return (
                  <div
                    key={day.dateString}
                    className={`rounded-2xl p-2 flex flex-col gap-2 border transition-colors ${
                      day.isToday
                        ? 'bg-indigo-50/40 border-indigo-200/80'
                        : 'bg-slate-50/50 border-slate-200/60'
                    }`}
                  >
                    {daySessions.length > 0 ? (
                      daySessions.map((session) => {
                        const gPartner = getPartner(session);
                        return (
                          <div
                            key={session.id}
                            onClick={() => onOpenSession(session)}
                            className="bg-white p-2.5 rounded-xl border border-slate-200/80 hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer space-y-1.5 group text-left"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.2 rounded">
                                {session.scheduledTime.split('-')[0].trim()}
                              </span>
                              {session.method === 'Online' ? (
                                <Video className="w-3 h-3 text-blue-500 shrink-0" />
                              ) : (
                                <Users className="w-3 h-3 text-purple-500 shrink-0" />
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <img
                                src={gPartner.peerAvatar}
                                alt={gPartner.peerName}
                                className="w-5 h-5 rounded-full object-cover shrink-0"
                              />
                              <span className="text-xs font-bold text-slate-900 truncate">
                                {gPartner.peerName.split(' ')[0]}
                              </span>
                            </div>

                            <p className="text-[10px] text-slate-600 font-medium truncate">
                              {gPartner.myLearningSkill}
                            </p>

                            <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden mt-1">
                              <div
                                className="bg-indigo-600 h-full rounded-full"
                                style={{ width: `${session.progressPercent}%` }}
                              />
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex-1 flex items-center justify-center text-center p-2">
                        <span className="text-[10px] text-slate-300 font-semibold">
                          Free
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
