export type SkillCategory =
  | 'Programming'
  | 'Design'
  | 'Communication'
  | 'Languages'
  | 'Music'
  | 'Photography'
  | 'Sports'
  | 'Academics'
  | 'Other Skills';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type LearningMethod =
  | 'Online'
  | 'In person'
  | 'Pair Programming'
  | 'Async Chat'
  | 'Project Sprint'
  | 'Quick Doubts'
  | 'Chat';

export type LearningStyleModality =
  | 'Hands-on Practice & Live Coding'
  | 'Visual Walkthrough & Diagrams'
  | 'Interactive Q&A & Flashcards'
  | 'Code Review & Assignment Debug';

export interface LearningFormatDetails {
  method: LearningMethod;
  platformOrVenue?: string; // e.g., 'Google Meet', 'SREC Central Library (2nd Floor)', 'VS Code Live Share'
  sessionDuration?: string; // e.g., '15 mins (Rapid)', '30 mins (Focused)', '45-60 mins (Standard)', '90+ mins (Deep Dive)'
  paceFrequency?: string; // e.g., 'One-time Session', '2x per Week', 'Weekend Sprint', 'Flexible'
  modalityStyle?: LearningStyleModality;
  targetOutcome?: string; // e.g., 'Complete Mini-Project', 'Debug Assignment', 'Exam Viva Prep'
  meetingUrlOrLocation?: string;
  sessionTool?: string; // e.g., 'Google Meet', 'VS Code Live Share', 'Figma', 'Discord'
  notesOrAgenda?: string;
}

export interface StudentReview {
  id: string;
  reviewerName: string;
  reviewerAvatar: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Student {
  id: string;
  name: string;
  college: string;
  department?: string;
  location?: string;
  avatar: string;
  teachSkills: string[];
  learnSkills: string[];
  category: SkillCategory;
  skillLevel: SkillLevel;
  rating: number;
  reviewsCount: number;
  sessionsHelped: number;
  bio: string;
  status: 'online' | 'available' | 'busy';
  year: string;
  availability: string;
  previousExchanges: string[];
  reviews: StudentReview[];
  rollNumber?: string;
  mobileNumber?: string;
  email?: string;
  batch?: string;
  preferredFormats?: LearningMethod[];
  preferredVenueOrTool?: string;
  preferredPace?: string;
  preferredDuration?: string;
  learningStyle?: LearningStyleModality;
}

export interface SkillRequest {
  id: string;
  fromStudentId: string;
  fromStudentName: string;
  fromStudentAvatar: string;
  fromStudentCollege: string;
  fromStudentRollNumber?: string;
  toStudentId: string;
  toStudentName: string;
  toStudentAvatar: string;
  toStudentCollege?: string;
  toStudentRollNumber?: string;
  teachSkillOffered: string;
  learnSkillWanted: string;
  proposal: string;
  message: string;
  preferredMethod: LearningMethod;
  preferredTime: string;
  preferredFormatDetails?: LearningFormatDetails;
  status: 'pending' | 'accepted' | 'declined' | 'withdrawn';
  date: string;
  isIncoming?: boolean;
  voiceNote?: VoiceNoteData;
  suggestedVenue?: string;
}

export interface SessionGoal {
  id: string;
  text: string;
  completed: boolean;
}

export interface ExchangeSession {
  id: string;
  requestId?: string;
  hostId?: string;
  hostName?: string;
  hostAvatar?: string;
  hostCollege?: string;
  hostRollNumber?: string;
  partnerId: string;
  partnerName: string;
  partnerAvatar: string;
  partnerCollege: string;
  partnerRollNumber?: string;
  skillLearning: string;
  skillSharing: string;
  status: 'active' | 'pending' | 'completed' | 'cancelled';
  method: LearningMethod;
  scheduledDate: string;
  scheduledTime: string;
  locationOrLink: string;
  formatDetails?: LearningFormatDetails;
  goals: SessionGoal[];
  notes: string;
  progressPercent: number;
  completedAt?: string;
  hoursLogged: number;
  isoDate?: string;
  durationMinutes?: number;
}

export interface DetailedSkill {
  id: string;
  name: string;
  type: 'teach' | 'learn';
  category: SkillCategory;
  level: SkillLevel;
  description: string;
  hoursSpent?: number;
  progressPercent?: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  college: string;
  department?: string;
  campusSpots?: string[];
  year: string;
  avatar: string;
  bio: string;
  points: number;
  skillsLearned: number;
  studentsHelped: number;
  learningHours: number;
  streakDays: number;
  rating: number;
  availability: string;
  rollNumber?: string;
  mobileNumber?: string;
  batch?: string;
  category?: SkillCategory;
  skillLevel?: SkillLevel;
  teachSkills?: string[];
  learnSkills?: string[];
  preferredFormats?: LearningMethod[];
  preferredVenueOrTool?: string;
  preferredPace?: string;
  preferredDuration?: string;
  learningStyle?: LearningStyleModality;
  profileCompleted?: boolean;
  detailedSkills: DetailedSkill[];
  settings: {
    notifications: {
      requests: boolean;
      sessions: boolean;
      community: boolean;
    };
    privacy: {
      publicProfile: boolean;
      allowDirectChat: boolean;
      showOnlineStatus: boolean;
    };
  };
}

export type SwapRequest = SkillRequest;

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
  category: string;
}

export interface LeaderboardPeer {
  id: string;
  rank: number;
  name: string;
  avatar: string;
  college: string;
  exchangesCount: number;
  points: number;
  badge: string;
  topSkill: string;
}

export interface StudySpot {
  id: string;
  name: string;
  building: string;
  floor: string;
  noiseLevel: 'Quiet' | 'Moderate' | 'Lively';
  wifiSpeed: string;
  activeLearnersCount: number;
  featuredFor: string[];
  image: string;
  checkedInPeers: Array<{ id: string; name: string; avatar: string; skill: string }>;
}

export interface VoiceNoteData {
  audioUrl: string;
  durationSeconds: number;
  createdAt: string;
}

// Global active view state
export type AppView =
  | 'splash'
  | 'auth'
  | 'home'
  | 'discover'
  | 'quick-match'
  | 'campus-hub'
  | 'exchanges'
  | 'session'
  | 'chats'
  | 'requests'
  | 'my-skills'
  | 'progress'
  | 'community'
  | 'profile';
