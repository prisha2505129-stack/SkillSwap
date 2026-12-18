import { LearningMethod, LearningStyleModality } from '../types';

export interface FormatDefinition {
  id: LearningMethod;
  name: string;
  shortLabel: string;
  tagline: string;
  badgeColor: string;
  bgLight: string;
  borderClass: string;
  accentText: string;
  iconName: 'video' | 'map-pin' | 'code' | 'message-square' | 'rocket' | 'zap';
  defaultTools: string[];
  recommendedDuration: string;
  description: string;
  idealFor: string;
}

export const LEARNING_FORMATS: FormatDefinition[] = [
  {
    id: 'Online',
    name: 'Online Video Call',
    shortLabel: 'Video Call',
    tagline: 'Face-to-face virtual session with screen sharing',
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
    bgLight: 'bg-blue-50/50',
    borderClass: 'border-blue-200',
    accentText: 'text-blue-600',
    iconName: 'video',
    defaultTools: ['Google Meet', 'Zoom', 'Microsoft Teams', 'Discord'],
    recommendedDuration: '45-60 mins',
    description: 'High-bandwidth learning with interactive screen sharing, whiteboard sketches, and direct voice conversation.',
    idealFor: 'Concept breakdowns, code walkthroughs, and step-by-step tool demonstrations.',
  },
  {
    id: 'In person',
    name: 'In-Person Campus Meet',
    shortLabel: 'Campus Meet',
    tagline: 'Meet up on campus for collaborative side-by-side study',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    bgLight: 'bg-emerald-50/50',
    borderClass: 'border-emerald-200',
    accentText: 'text-emerald-600',
    iconName: 'map-pin',
    defaultTools: [
      'SREC Central Library (2nd Floor Discussion Zone)',
      'CSE Department Lab Hall',
      'Tech Park Study Lounge',
      'Campus Cafeteria Garden Booths',
    ],
    recommendedDuration: '60 mins',
    description: 'Connect on campus in quiet study spaces or lab halls for hands-on, face-to-face mentorship and notebook reviews.',
    idealFor: 'Lab exam prep, hardware projects, mathematical proofs, and collaborative notebook study.',
  },
  {
    id: 'Pair Programming',
    name: 'Pair Programming & Live Collab',
    shortLabel: 'Pair Coding',
    tagline: 'Real-time collaborative code editor or design canvas',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    bgLight: 'bg-purple-50/50',
    borderClass: 'border-purple-200',
    accentText: 'text-purple-600',
    iconName: 'code',
    defaultTools: ['VS Code Live Share', 'GitHub Codespaces', 'Replit Multiplayer', 'Figma Jam'],
    recommendedDuration: '60-90 mins',
    description: 'Co-code in a synchronized IDE with live cursor tracking, driver-navigator rotation, and instant bug fixes.',
    idealFor: 'Debugging complex assignments, building full-stack APIs, and algorithmic challenge solving.',
  },
  {
    id: 'Async Chat',
    name: 'Async Chat & Voice Notes',
    shortLabel: 'Async Chat',
    tagline: 'Text threads, code snippets & voice notes at your own pace',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    bgLight: 'bg-amber-50/50',
    borderClass: 'border-amber-200',
    accentText: 'text-amber-600',
    iconName: 'message-square',
    defaultTools: ['SkillSwap In-App Chat', 'Discord Channel', 'WhatsApp / Telegram Group'],
    recommendedDuration: 'Flexible Async',
    description: 'Low-pressure, flexible exchanges. Drop code snippets, get feedback, and ask clarifying questions on your schedule.',
    idealFor: 'Code reviews, study resource recommendations, resume tips, and bite-sized questions.',
  },
  {
    id: 'Project Sprint',
    name: 'Project-Based Sprint',
    shortLabel: 'Project Sprint',
    tagline: 'Build a tangible mini-project or milestone together',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    bgLight: 'bg-rose-50/50',
    borderClass: 'border-rose-200',
    accentText: 'text-rose-600',
    iconName: 'rocket',
    defaultTools: ['GitHub Pull Requests', 'Notion Kanban', 'Trello Board', 'Live Demo Link'],
    recommendedDuration: '90+ mins (Multi-part)',
    description: 'Structured sprint where you both build a portfolio-ready artifact, deploy an app, or finish an end-to-end module.',
    idealFor: 'Hackathon preparation, capstone mini-projects, and end-of-semester submissions.',
  },
  {
    id: 'Quick Doubts',
    name: '15-Min Rapid Doubts & Drill',
    shortLabel: 'Quick Doubts',
    tagline: 'Fast targeted unblocking session for specific errors',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    bgLight: 'bg-cyan-50/50',
    borderClass: 'border-cyan-200',
    accentText: 'text-cyan-600',
    iconName: 'zap',
    defaultTools: ['Fast Google Meet', 'In-App Voice Call', 'Direct Screenshare'],
    recommendedDuration: '15 mins',
    description: 'Laser-focused 15-minute quick sprint to eliminate a stubborn compiler bug or clarify an exam theory point fast.',
    idealFor: 'Compiler errors, Git merge conflicts, tricky syntax questions, and last-minute viva practice.',
  },
];

export const CAMPUS_VENUES = [
  'SREC Central Library (2nd Floor Discussion Zone)',
  'CSE Department Lab Hall',
  'Tech Park Study Lounge',
  'Campus Cafeteria Garden Booths',
  'Innovation & Entrepreneurship Cell (IEDC)',
  'Mechanical & Robotics Lab Lobby',
  'Student Center Open Amphitheater',
];

export const ONLINE_TOOLS = [
  'Google Meet',
  'Zoom Video Meeting',
  'Microsoft Teams',
  'VS Code Live Share',
  'GitHub Codespaces',
  'Discord Voice & Screen',
  'Replit Multiplayer',
  'Figma Live Canvas',
];

export const SESSION_DURATIONS = [
  { id: '15 mins (Rapid)', label: '15 Mins', badge: 'Quick Doubt' },
  { id: '30 mins (Focused)', label: '30 Mins', badge: 'Targeted' },
  { id: '45-60 mins (Standard)', label: '45-60 Mins', badge: 'Standard' },
  { id: '90+ mins (Deep Dive)', label: '90+ Mins', badge: 'Deep Dive' },
];

export const PACE_FREQUENCIES = [
  'One-off Targeted Session',
  'Twice a Week Regular Series',
  'Weekly Habit (1x/week)',
  'Weekend Intensive Sprint',
  'Flexible / As Needed',
];

export const LEARNING_STYLES: { id: LearningStyleModality; label: string; desc: string }[] = [
  {
    id: 'Hands-on Practice & Live Coding',
    label: 'Hands-on Practice',
    desc: 'Writing code together, building examples live, active keystrokes.',
  },
  {
    id: 'Visual Walkthrough & Diagrams',
    label: 'Visual & Diagrams',
    desc: 'Architecture diagrams, mental models, flowchart sketches.',
  },
  {
    id: 'Interactive Q&A & Flashcards',
    label: 'Interactive Q&A',
    desc: 'Socratic dialogue, viva practice questions, conceptual drills.',
  },
  {
    id: 'Code Review & Assignment Debug',
    label: 'Code Review & Debug',
    desc: 'Line-by-line code critique, refactoring advice, fixing exceptions.',
  },
];

// Helper to get format config by method
export function getFormatConfig(method: LearningMethod | string): FormatDefinition {
  const match = LEARNING_FORMATS.find(
    (f) => f.id.toLowerCase() === (method || '').toLowerCase()
  );
  if (match) return match;
  if ((method || '').toLowerCase() === 'chat') {
    return LEARNING_FORMATS.find((f) => f.id === 'Async Chat') || LEARNING_FORMATS[0];
  }
  return LEARNING_FORMATS[0];
}
