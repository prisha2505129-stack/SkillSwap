import { ExchangeSession } from '../types';

export interface DaySchedule {
  date: Date;
  dateString: string; // YYYY-MM-DD
  dayName: string; // 'Monday', 'Tuesday', etc.
  dayShort: string; // 'Mon', 'Tue', etc.
  dayNumber: number; // 21, 22, etc.
  isToday: boolean;
  isPast: boolean;
  sessions: ExchangeSession[];
  totalMinutes: number;
  totalHours: number;
}

export interface WeeklyCommitmentSummary {
  weekStart: Date;
  weekEnd: Date;
  weekLabel: string; // e.g. "Sep 21 – Sep 27, 2026"
  totalMinutes: number;
  totalHours: number;
  sessionsCount: number;
  learningHours: number;
  teachingHours: number;
  inPersonCount: number;
  onlineCount: number;
  nextSession: ExchangeSession | null;
  days: DaySchedule[];
}

/**
 * Returns reference "current" date for the application matching real system date and time
 */
export function getAppCurrentDate(): Date {
  return new Date();
}

/**
 * Formats a Date object into YYYY-MM-DD
 */
export function formatIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Helper to compute date metadata relative to the current real date
 */
export function getRelativeDateInfo(offsetDays: number) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const isoDate = formatIsoDate(d);
  const weekday = d.toLocaleDateString('en-US', { weekday: 'long' });
  const monthShort = d.toLocaleDateString('en-US', { month: 'short' });
  const monthLong = d.toLocaleDateString('en-US', { month: 'long' });
  const dayNum = d.getDate();
  const year = d.getFullYear();

  let scheduledDate = `${weekday}, ${monthShort} ${dayNum}`;
  if (offsetDays === 0) {
    scheduledDate = `Today (${weekday}, ${monthShort} ${dayNum})`;
  } else if (offsetDays === 1) {
    scheduledDate = `Tomorrow (${weekday}, ${monthShort} ${dayNum})`;
  } else if (offsetDays === -1) {
    scheduledDate = `Yesterday (${weekday}, ${monthShort} ${dayNum})`;
  }

  return {
    isoDate,
    scheduledDate,
    dateObj: d,
    formattedLong: `${monthLong} ${dayNum}, ${year}`,
    formattedShort: `${monthShort} ${dayNum}, ${year}`,
  };
}

/**
 * Parses duration in minutes from session
 */
export function getSessionDurationMinutes(session: ExchangeSession): number {
  if (session.durationMinutes && session.durationMinutes > 0) {
    return session.durationMinutes;
  }
  
  const timeStr = (session.scheduledTime || '').toLowerCase();
  if (timeStr.includes('1 hr 30') || timeStr.includes('90 min')) return 90;
  if (timeStr.includes('1 hr 15') || timeStr.includes('75 min')) return 75;
  if (timeStr.includes('1 hr') || timeStr.includes('60 min')) return 60;
  if (timeStr.includes('45 min')) return 45;
  if (timeStr.includes('2 hr')) return 120;

  // Try parsing "5:30 PM - 6:45 PM"
  const rangeMatch = session.scheduledTime.match(/(\d+):?(\d+)?\s*(am|pm)\s*-\s*(\d+):?(\d+)?\s*(am|pm)/i);
  if (rangeMatch) {
    let h1 = parseInt(rangeMatch[1], 10);
    const m1 = rangeMatch[2] ? parseInt(rangeMatch[2], 10) : 0;
    const p1 = rangeMatch[3].toUpperCase();
    if (p1 === 'PM' && h1 < 12) h1 += 12;
    if (p1 === 'AM' && h1 === 12) h1 = 0;

    let h2 = parseInt(rangeMatch[4], 10);
    const m2 = rangeMatch[5] ? parseInt(rangeMatch[5], 10) : 0;
    const p2 = rangeMatch[6].toUpperCase();
    if (p2 === 'PM' && h2 < 12) h2 += 12;
    if (p2 === 'AM' && h2 === 12) h2 = 0;

    const diff = (h2 * 60 + m2) - (h1 * 60 + m1);
    if (diff > 0) return diff;
  }

  return 60; // default 1 hour
}

/**
 * Extracts or infers ISO Date (YYYY-MM-DD) for a session
 */
export function getSessionDateKey(session: ExchangeSession, refMonday: Date): string {
  if (session.isoDate && /^\d{4}-\d{2}-\d{2}$/.test(session.isoDate)) {
    return session.isoDate;
  }

  const dateText = (session.scheduledDate || '').toLowerCase();
  
  // Mapping based on relative or day names for the reference week
  const daysOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  
  if (dateText.includes('today')) {
    const today = getAppCurrentDate();
    return formatIso(today);
  }
  if (dateText.includes('tomorrow')) {
    const tomorrow = new Date(getAppCurrentDate());
    tomorrow.setDate(tomorrow.getDate() + 1);
    return formatIso(tomorrow);
  }

  for (let i = 0; i < 7; i++) {
    const d = new Date(refMonday);
    d.setDate(refMonday.getDate() + i);
    const dayName = daysOfWeek[d.getDay()];
    if (dateText.includes(dayName) || dateText.includes(dayName.slice(0, 3))) {
      return formatIso(d);
    }
  }

  // Fallback to Monday of reference week
  return formatIso(refMonday);
}

function formatIso(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Builds weekly schedule and commitment summary for any given week offset
 */
export function getWeeklyCommitment(
  sessions: ExchangeSession[],
  weekOffset: number = 0,
  referenceDate?: Date
): WeeklyCommitmentSummary {
  const baseDate = referenceDate ? new Date(referenceDate) : getAppCurrentDate();
  
  // Find Monday of reference week
  const dayOfWeek = baseDate.getDay(); // 0 = Sun, 1 = Mon, ...
  const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  
  const monday = new Date(baseDate);
  monday.setDate(baseDate.getDate() + distanceToMonday + (weekOffset * 7));
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  const todayIso = formatIso(baseDate);

  // Initialize 7 days Mon - Sun
  const days: DaySchedule[] = [];
  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const dayShorts = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  for (let i = 0; i < 7; i++) {
    const dayDate = new Date(monday);
    dayDate.setDate(monday.getDate() + i);
    const dateString = formatIso(dayDate);
    const isToday = dateString === todayIso;
    const isPast = dateString < todayIso;

    days.push({
      date: dayDate,
      dateString,
      dayName: dayNames[i],
      dayShort: dayShorts[i],
      dayNumber: dayDate.getDate(),
      isToday,
      isPast,
      sessions: [],
      totalMinutes: 0,
      totalHours: 0,
    });
  }

  // Filter only active or pending sessions (or all relevant scheduled sessions)
  let totalMinutes = 0;
  let learningMinutes = 0;
  let teachingMinutes = 0;
  let inPersonCount = 0;
  let onlineCount = 0;

  // Map sessions into days
  sessions.forEach((session) => {
    // Only schedule active or pending for weekly commitment (exclude past completed from active commitment)
    const sessionKey = getSessionDateKey(session, monday);
    const dayMatch = days.find((d) => d.dateString === sessionKey);

    if (dayMatch) {
      dayMatch.sessions.push(session);
      
      const duration = getSessionDurationMinutes(session);
      dayMatch.totalMinutes += duration;
      dayMatch.totalHours = Number((dayMatch.totalMinutes / 60).toFixed(1));

      if (session.status === 'active' || session.status === 'pending') {
        totalMinutes += duration;
        learningMinutes += Math.round(duration / 2);
        teachingMinutes += Math.round(duration / 2);
        if (session.method === 'In person') inPersonCount++;
        if (session.method === 'Online') onlineCount++;
      }
    }
  });

  // Sort sessions within each day
  days.forEach((day) => {
    day.sessions.sort((a, b) => (a.scheduledTime || '').localeCompare(b.scheduledTime || ''));
  });

  // Calculate next session from today
  const activeSessions = sessions.filter((s) => s.status === 'active');
  const futureDays = days.filter((d) => !d.isPast || d.isToday);
  let nextSession: ExchangeSession | null = null;
  for (const fDay of futureDays) {
    const found = fDay.sessions.find((s) => s.status === 'active');
    if (found) {
      nextSession = found;
      break;
    }
  }
  if (!nextSession && activeSessions.length > 0) {
    nextSession = activeSessions[0];
  }

  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  const startMonth = monthNames[monday.getMonth()];
  const endMonth = monthNames[sunday.getMonth()];
  const weekLabel = startMonth === endMonth
    ? `${startMonth} ${monday.getDate()} – ${sunday.getDate()}, ${monday.getFullYear()}`
    : `${startMonth} ${monday.getDate()} – ${endMonth} ${sunday.getDate()}, ${sunday.getFullYear()}`;

  const allScheduledInWeek = days.reduce((acc, d) => acc + d.sessions.length, 0);

  return {
    weekStart: monday,
    weekEnd: sunday,
    weekLabel,
    totalMinutes,
    totalHours: Number((totalMinutes / 60).toFixed(1)),
    sessionsCount: allScheduledInWeek,
    learningHours: Number((learningMinutes / 60).toFixed(1)),
    teachingHours: Number((teachingMinutes / 60).toFixed(1)),
    inPersonCount,
    onlineCount,
    nextSession,
    days,
  };
}

/**
 * Generate Google Calendar URL for an exchange session
 */
export function generateGoogleCalendarUrl(session: ExchangeSession): string {
  const title = encodeURIComponent(`SkillSwap: ${session.skillLearning} ↔ ${session.skillSharing} with ${session.partnerName}`);
  const details = encodeURIComponent(
    `SkillSwap Campus Exchange Session at SREC\nPartner: ${session.partnerName} (${session.partnerCollege})\nLearning: ${session.skillLearning}\nTeaching: ${session.skillSharing}\nFormat: ${session.method}\nLink/Venue: ${session.locationOrLink}\n\nGoals:\n` +
    (session.goals || []).map((g) => `- ${g.text}`).join('\n')
  );
  const location = encodeURIComponent(session.locationOrLink || 'Sri Ramakrishna Engineering College');

  // Dates formatted YYYYMMDDTHHmmssZ
  const iso = session.isoDate || formatIso(getAppCurrentDate());
  const cleanDate = iso.replace(/-/g, '');
  const startTime = `${cleanDate}T120000Z`;
  const endTime = `${cleanDate}T131500Z`;

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}&dates=${startTime}/${endTime}`;
}

/**
 * Download standard .ics file for calendar apps (Apple Calendar, Outlook, etc.)
 */
export function downloadIcsFile(session: ExchangeSession) {
  const iso = session.isoDate || formatIso(getAppCurrentDate());
  const cleanDate = iso.replace(/-/g, '');
  const startStamp = `${cleanDate}T120000Z`;
  const endStamp = `${cleanDate}T131500Z`;
  
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SkillSwap SREC//Campus Peer Exchange//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:skillswap-${session.id}@srec.ac.in`,
    `DTSTAMP:${startStamp}`,
    `DTSTART:${startStamp}`,
    `DTEND:${endStamp}`,
    `SUMMARY:SkillSwap: ${session.skillLearning} with ${session.partnerName}`,
    `DESCRIPTION:Peer learning session on ${session.skillLearning} in exchange for ${session.skillSharing}. Venue: ${session.locationOrLink}`,
    `LOCATION:${session.locationOrLink}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `SkillSwap-${session.partnerName.replace(/\s+/g, '_')}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
