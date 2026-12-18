import React, { useState, useMemo } from 'react';
import {
  Award,
  CheckCircle2,
  Lock,
  Sparkles,
  ArrowRight,
  Clock,
  Compass,
  Zap,
  Users,
  Target,
  Trophy,
  Star,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  BookOpen,
  HelpCircle,
  Share2,
} from 'lucide-react';
import { UserProfile } from '../types';

export type MilestoneTier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
export type MilestoneLevel = 'Novice' | 'Advanced Beginner' | 'Competent' | 'Proficient' | 'Expert';

export interface RoadmapObjective {
  id: string;
  text: string;
  completed: boolean;
}

export interface RoadmapMilestone {
  id: string;
  levelNumber: number;
  levelTitle: MilestoneLevel;
  stageName: string;
  tagline: string;
  badge: {
    id: string;
    title: string;
    tier: MilestoneTier;
    symbol: string;
    description: string;
    xpReward: number;
  };
  status: 'completed' | 'in_progress' | 'locked';
  completedDate?: string;
  estimatedHours: string;
  objectives: RoadmapObjective[];
  peerExchangeChallenge: string;
  keyDeliverable: string;
}

export interface SkillRoadmapDefinition {
  skillId: string;
  skillName: string;
  category: string;
  description: string;
  milestones: RoadmapMilestone[];
}

// Built-in predefined roadmaps for high-demand campus skills
const PRESET_ROADMAPS: Record<string, SkillRoadmapDefinition> = {
  'react-frontend': {
    skillId: 'react-frontend',
    skillName: 'React & Modern Frontend',
    category: 'Programming',
    description: 'From understanding component hierarchy to architecting scalable, full-stack SPAs and mentoring peers.',
    milestones: [
      {
        id: 'rf-m1',
        levelNumber: 1,
        levelTitle: 'Novice',
        stageName: 'Component Foundations & JSX',
        tagline: 'Grasp component trees, props flow, and declarative DOM rendering',
        badge: {
          id: 'badge-rf-1',
          title: 'JSX Pioneer',
          tier: 'Bronze',
          symbol: '🌱',
          description: 'Mastered basic JSX composition, props destructuring, and Vite development tooling.',
          xpReward: 100,
        },
        status: 'completed',
        completedDate: '2 weeks ago',
        estimatedHours: '12 hrs',
        objectives: [
          { id: 'rf-1-1', text: 'Set up Vite + TypeScript development environment', completed: true },
          { id: 'rf-1-2', text: 'Build 5 reusable UI components with TypeScript props', completed: true },
          { id: 'rf-1-3', text: 'Master conditional rendering and mapping list elements', completed: true },
        ],
        peerExchangeChallenge: 'Code review session: Walk a peer through your first multi-component layout.',
        keyDeliverable: 'A clean student portfolio card component with dynamic props.',
      },
      {
        id: 'rf-m2',
        levelNumber: 2,
        levelTitle: 'Advanced Beginner',
        stageName: 'State, Hooks & Lifecycle',
        tagline: 'Manage reactive state, async side-effects, and form inputs smoothly',
        badge: {
          id: 'badge-rf-2',
          title: 'Hook Craftsperson',
          tier: 'Silver',
          symbol: '⚡',
          description: 'Demonstrated proficiency in useState, useEffect cleanups, and complex input state management.',
          xpReward: 200,
        },
        status: 'completed',
        completedDate: '5 days ago',
        estimatedHours: '18 hrs',
        objectives: [
          { id: 'rf-2-1', text: 'Implement form validation and controlled inputs', completed: true },
          { id: 'rf-2-2', text: 'Fetch and safely render REST API / JSON mock data with useEffect', completed: true },
          { id: 'rf-2-3', text: 'Build custom hooks for localStorage and window dimension tracking', completed: true },
        ],
        peerExchangeChallenge: 'Pair programming: Pair with an SREC peer to debug race conditions in API calls.',
        keyDeliverable: 'Interactive task tracker with live filtering, local persistence, and error boundaries.',
      },
      {
        id: 'rf-m3',
        levelNumber: 3,
        levelTitle: 'Competent',
        stageName: 'Architecture, State Management & Animation',
        tagline: 'Scale web applications with modular contexts, routing, and responsive layout polish',
        badge: {
          id: 'badge-rf-3',
          title: 'Architecture Navigator',
          tier: 'Gold',
          symbol: '🏛️',
          description: 'Designed unified global state, accessible navigation patterns, and fluid motion transitions.',
          xpReward: 350,
        },
        status: 'in_progress',
        estimatedHours: '25 hrs',
        objectives: [
          { id: 'rf-3-1', text: 'Architect clean Context API / state stores avoiding unnecessary re-renders', completed: true },
          { id: 'rf-3-2', text: 'Incorporate motion transitions and modal accessibility focus locks', completed: true },
          { id: 'rf-3-3', text: 'Implement debounce search and optimistic UI update patterns', completed: false },
        ],
        peerExchangeChallenge: 'Host a 45-minute peer session explaining component decoupling to a junior.',
        keyDeliverable: 'A complete campus peer-to-peer exchange or booking web app.',
      },
      {
        id: 'rf-m4',
        levelNumber: 4,
        levelTitle: 'Proficient',
        stageName: 'Performance, Testing & Peer Mentoring',
        tagline: 'Profile render bottlenecks, write test suites, and mentor campus peers',
        badge: {
          id: 'badge-rf-4',
          title: 'Senior Frontend Mentor',
          tier: 'Platinum',
          symbol: '🛡️',
          description: 'Active peer tutor on SkillSwap with verified code review contributions and performance mastery.',
          xpReward: 500,
        },
        status: 'locked',
        estimatedHours: '30 hrs',
        objectives: [
          { id: 'rf-4-1', text: 'Profile React DevTools flamegraphs and eliminate wasted re-renders', completed: false },
          { id: 'rf-4-2', text: 'Conduct 3 official peer code reviews for SREC CSE students', completed: false },
          { id: 'rf-4-3', text: 'Implement comprehensive component tests with Vitest and Testing Library', completed: false },
        ],
        peerExchangeChallenge: 'Complete 3 successful mentoring exchanges helping peers resolve complex React state bugs.',
        keyDeliverable: 'Production-ready web application with >90 Lighthouse score and audit report.',
      },
      {
        id: 'rf-m5',
        levelNumber: 5,
        levelTitle: 'Expert',
        stageName: 'Full-Stack Mastery & Campus Leader',
        tagline: 'Pioneer production grade systems, contribute to open source, and lead study sprints',
        badge: {
          id: 'badge-rf-5',
          title: 'Campus Tech Grandmaster',
          tier: 'Diamond',
          symbol: '👑',
          description: 'Recognized technical leader capable of architecting enterprise-grade apps and inspiring the community.',
          xpReward: 1000,
        },
        status: 'locked',
        estimatedHours: '40+ hrs',
        objectives: [
          { id: 'rf-5-1', text: 'Lead a college hackathon project team or publish an open source npm utility', completed: false },
          { id: 'rf-5-2', text: 'Conduct an in-person or live virtual workshop on modern React for 20+ students', completed: false },
          { id: 'rf-5-3', text: 'Author a comprehensive study guide or blog on full-stack web engineering', completed: false },
        ],
        peerExchangeChallenge: 'Mentor 5 junior teams through their end-of-semester software capstone projects.',
        keyDeliverable: 'Full-stack platform deployed on Cloud with automated CI/CD and telemetry.',
      },
    ],
  },

  'python-dsa': {
    skillId: 'python-dsa',
    skillName: 'Python & Data Structures',
    category: 'Programming',
    description: 'Master core algorithmic problem solving, linear and tree data structures, and competitive programming.',
    milestones: [
      {
        id: 'pd-m1',
        levelNumber: 1,
        levelTitle: 'Novice',
        stageName: 'Python Syntax & Built-in Collections',
        tagline: 'Master pythonic loops, lists, sets, dictionaries, and time complexities',
        badge: {
          id: 'badge-pd-1',
          title: 'Python Apprentice',
          tier: 'Bronze',
          symbol: '🐍',
          description: 'Firm foundation in Python syntax, slicing, list comprehensions, and Big-O notation.',
          xpReward: 100,
        },
        status: 'completed',
        completedDate: '3 weeks ago',
        estimatedHours: '10 hrs',
        objectives: [
          { id: 'pd-1-1', text: 'Understand Big-O time and space complexity with examples', completed: true },
          { id: 'pd-1-2', text: 'Master list comprehensions, lambda functions, and dictionary lookups', completed: true },
          { id: 'pd-1-3', text: 'Solve 15 basic LeetCode/HackerRank Easy problems', completed: true },
        ],
        peerExchangeChallenge: 'Explain Big-O analysis of 3 different searching algorithms to a study partner.',
        keyDeliverable: 'Annotated notebook comparing Python list vs set lookup speeds.',
      },
      {
        id: 'pd-m2',
        levelNumber: 2,
        levelTitle: 'Advanced Beginner',
        stageName: 'Linear Data Structures & Recursion',
        tagline: 'Implement linked lists, stacks, queues, and recursive call stacks from scratch',
        badge: {
          id: 'badge-pd-2',
          title: 'Pointer & Stack Smith',
          tier: 'Silver',
          symbol: '🧱',
          description: 'Successfully implemented manual linked lists, queue buffers, and recursive traversals.',
          xpReward: 200,
        },
        status: 'completed',
        completedDate: '1 week ago',
        estimatedHours: '16 hrs',
        objectives: [
          { id: 'pd-2-1', text: 'Implement singly & doubly linked lists with insertion and deletion', completed: true },
          { id: 'pd-2-2', text: 'Solve valid parentheses and monotonic stack problem patterns', completed: true },
          { id: 'pd-2-3', text: 'Master recursive base cases and recursion tree tracing', completed: true },
        ],
        peerExchangeChallenge: 'Live coding session: Solve the Two-Sum and Reverse Linked List problems on whiteboard.',
        keyDeliverable: 'Custom Python class module implementing Queue, Deque, and Stack without imports.',
      },
      {
        id: 'pd-m3',
        levelNumber: 3,
        levelTitle: 'Competent',
        stageName: 'Trees, Heaps & Graph Traversals',
        tagline: 'Traverse Binary Search Trees, BFS/DFS matrices, and Priority Queues',
        badge: {
          id: 'badge-pd-3',
          title: 'Graph Navigator',
          tier: 'Gold',
          symbol: '🌲',
          description: 'Proficient in depth-first search, breadth-first search, and binary tree traversals.',
          xpReward: 350,
        },
        status: 'in_progress',
        estimatedHours: '24 hrs',
        objectives: [
          { id: 'pd-3-1', text: 'Master BST insertion, deletion, and in-order / level-order traversals', completed: true },
          { id: 'pd-3-2', text: 'Implement BFS and DFS on adjacency list graphs and grid mazes', completed: false },
          { id: 'pd-3-3', text: 'Solve 25 medium-tier LeetCode graph and tree questions', completed: false },
        ],
        peerExchangeChallenge: 'Debug a classmate’s recursive tree traversal during a 30m peer study sprint.',
        keyDeliverable: 'Maze-solver visualizer script implementing Dijkstra or BFS shortest path.',
      },
      {
        id: 'pd-m4',
        levelNumber: 4,
        levelTitle: 'Proficient',
        stageName: 'Dynamic Programming & Interview Prep',
        tagline: 'Memoization, tabulation, and technical interview mock sessions',
        badge: {
          id: 'badge-pd-4',
          title: 'Algorithm Alchemist',
          tier: 'Platinum',
          symbol: '🔮',
          description: 'Solved top 50 interview questions across Dynamic Programming, backtracking, and greedy logic.',
          xpReward: 500,
        },
        status: 'locked',
        estimatedHours: '30 hrs',
        objectives: [
          { id: 'pd-4-1', text: 'Master 0/1 Knapsack, Longest Common Subsequence, and Coin Change', completed: false },
          { id: 'pd-4-2', text: 'Participate in 2 mock technical interviews on SkillSwap', completed: false },
          { id: 'pd-4-3', text: 'Achieve a top 25% ranking in an SREC department coding contest', completed: false },
        ],
        peerExchangeChallenge: 'Lead a mock technical interview session acting as the interviewer for a peer.',
        keyDeliverable: 'Complete DSA cheatsheet repository with visual explanation diagrams.',
      },
      {
        id: 'pd-m5',
        levelNumber: 5,
        levelTitle: 'Expert',
        stageName: 'Competitive Programming & Algorithmic Tutor',
        tagline: 'Solve advanced graph algorithms, contribute to college contests, and coach juniors',
        badge: {
          id: 'badge-pd-5',
          title: 'Grandmaster Coder',
          tier: 'Diamond',
          symbol: '🏆',
          description: 'Recognized campus competitive coder with 150+ solved challenges and peer tutoring excellence.',
          xpReward: 1000,
        },
        status: 'locked',
        estimatedHours: '40+ hrs',
        objectives: [
          { id: 'pd-5-1', text: 'Solve 150+ curated LeetCode/CodeChef algorithmic challenges', completed: false },
          { id: 'pd-5-2', text: 'Organize a department-level peer coding problem sprint', completed: false },
          { id: 'pd-5-3', text: 'Mentor 5 students who successfully clear their placement technical rounds', completed: false },
        ],
        peerExchangeChallenge: 'Host weekly DSA office hours for 1st/2nd year SREC engineering students.',
        keyDeliverable: 'A published open repository of optimized problem solutions with complexity write-ups.',
      },
    ],
  },

  'ui-ux-figma': {
    skillId: 'ui-ux-figma',
    skillName: 'UI/UX Design in Figma',
    category: 'Design',
    description: 'Transform user requirements into intuitive wireframes, responsive design systems, and interactive prototypes.',
    milestones: [
      {
        id: 'ux-m1',
        levelNumber: 1,
        levelTitle: 'Novice',
        stageName: 'Figma Canvas & Vector Basics',
        tagline: 'Understand layout frames, typography pairing, and vector geometry',
        badge: {
          id: 'badge-ux-1',
          title: 'Pixel Apprentice',
          tier: 'Bronze',
          symbol: '🎨',
          description: 'Mastered Figma frames, layout grids, basic shapes, and color styles.',
          xpReward: 100,
        },
        status: 'completed',
        completedDate: '4 weeks ago',
        estimatedHours: '10 hrs',
        objectives: [
          { id: 'ux-1-1', text: 'Configure an 8pt spatial grid system and layout constraints', completed: true },
          { id: 'ux-1-2', text: 'Create clean typography and color palette variable tokens', completed: true },
          { id: 'ux-1-3', text: 'Design 3 high-contrast mobile screen wireframes', completed: true },
        ],
        peerExchangeChallenge: 'Walk an engineering peer through how designers construct UI components.',
        keyDeliverable: 'A 5-screen wireframe flow for a campus food delivery or book exchange concept.',
      },
      {
        id: 'ux-m2',
        levelNumber: 2,
        levelTitle: 'Advanced Beginner',
        stageName: 'Auto Layout & Responsive Components',
        tagline: 'Master flexible padding, hugging/filling, and component variants',
        badge: {
          id: 'badge-ux-2',
          title: 'Layout Virtuoso',
          tier: 'Silver',
          symbol: '📐',
          description: 'Expertise in Auto Layout 5.0, nested responsive frames, and component properties.',
          xpReward: 200,
        },
        status: 'in_progress',
        estimatedHours: '15 hrs',
        objectives: [
          { id: 'ux-2-1', text: 'Build responsive button variants with icons, hover, and disabled states', completed: true },
          { id: 'ux-2-2', text: 'Construct nested auto-layout cards that gracefully adapt to screen width', completed: true },
          { id: 'ux-2-3', text: 'Design interactive form controls (text fields, checkboxes, dropdowns)', completed: false },
        ],
        peerExchangeChallenge: 'Exchange design files with an engineer: inspect whether your tokens export cleanly to CSS.',
        keyDeliverable: 'A cohesive UI kit with 15+ flexible, auto-layout components.',
      },
      {
        id: 'ux-m3',
        levelNumber: 3,
        levelTitle: 'Competent',
        stageName: 'Interactive Prototyping & Micro-Interactions',
        tagline: 'Bring screens to life with smart animate, component variants, and tactile feedback',
        badge: {
          id: 'badge-ux-3',
          title: 'Motion & Flow Artisan',
          tier: 'Gold',
          symbol: '✨',
          description: 'Built realistic clickable prototypes with smooth smart-animate transitions and scroll behaviors.',
          xpReward: 350,
        },
        status: 'locked',
        estimatedHours: '20 hrs',
        objectives: [
          { id: 'ux-3-1', text: 'Build interactive components with hover and click state transitions', completed: false },
          { id: 'ux-3-2', text: 'Design modal overlays, drawers, and bottom sheet micro-interactions', completed: false },
          { id: 'ux-3-3', text: 'Conduct user testing with 3 classmates and iterate based on feedback', completed: false },
        ],
        peerExchangeChallenge: 'Conduct an in-person usability testing session with 2 fellow students on campus.',
        keyDeliverable: 'Full mobile app clickable prototype with animated transitions and onboarding.',
      },
      {
        id: 'ux-m4',
        levelNumber: 4,
        levelTitle: 'Proficient',
        stageName: 'Design Systems & Accessibility Standards',
        tagline: 'Enforce WCAG AA contrast, design tokens, and developer handoff specs',
        badge: {
          id: 'badge-ux-4',
          title: 'System Architect',
          tier: 'Platinum',
          symbol: '💎',
          description: 'Engineered an accessible design system with comprehensive documentation and token hierarchy.',
          xpReward: 500,
        },
        status: 'locked',
        estimatedHours: '28 hrs',
        objectives: [
          { id: 'ux-4-1', text: 'Audit color palettes for WCAG 2.1 AA/AAA compliance', completed: false },
          { id: 'ux-4-2', text: 'Establish dark mode and light mode semantic color token sets', completed: false },
          { id: 'ux-4-3', text: 'Prepare redline handoff documentation for engineering teammates', completed: false },
        ],
        peerExchangeChallenge: 'Partner with a student developer to implement your Figma design system in Tailwind CSS.',
        keyDeliverable: 'Published Figma community UI library with documented design guidelines.',
      },
      {
        id: 'ux-m5',
        levelNumber: 5,
        levelTitle: 'Expert',
        stageName: 'Product Design Leadership & Portfolio',
        tagline: 'Solve complex campus problems with end-to-end user research, case studies, and design critiques',
        badge: {
          id: 'badge-ux-5',
          title: 'Design Master & Lead',
          tier: 'Diamond',
          symbol: '🌟',
          description: 'Led end-to-end design sprints, published detailed case studies, and mentored junior designers.',
          xpReward: 1000,
        },
        status: 'locked',
        estimatedHours: '35+ hrs',
        objectives: [
          { id: 'ux-5-1', text: 'Publish 2 in-depth Behance / personal case studies with user research data', completed: false },
          { id: 'ux-5-2', text: 'Lead design for a college club or winning hackathon product', completed: false },
          { id: 'ux-5-3', text: 'Mentor 3 aspiring campus UI/UX designers through portfolio critiques', completed: false },
        ],
        peerExchangeChallenge: 'Host an open design critique session reviewing Figma files submitted by classmates.',
        keyDeliverable: 'Comprehensive UX portfolio case study documenting user research, wireframes, and business outcomes.',
      },
    ],
  },
};

// Generic generator for any student skill not predefined above
const generateCustomRoadmap = (skillName: string, category: string): SkillRoadmapDefinition => {
  return {
    skillId: `custom-${skillName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
    skillName,
    category,
    description: `A structured student roadmap to master ${skillName}, track milestones, and earn peer recognition.`,
    milestones: [
      {
        id: `m1-${skillName}`,
        levelNumber: 1,
        levelTitle: 'Novice',
        stageName: `${skillName} Core Fundamentals`,
        tagline: `Grasp the essential concepts and setup required for ${skillName}`,
        badge: {
          id: `b1-${skillName}`,
          title: `${skillName.split(' ')[0]} Explorer`,
          tier: 'Bronze',
          symbol: '🌱',
          description: `Established a firm grasp of ${skillName} fundamentals, terminology, and core concepts.`,
          xpReward: 100,
        },
        status: 'completed',
        completedDate: '2 weeks ago',
        estimatedHours: '8 hrs',
        objectives: [
          { id: 'c-1-1', text: `Learn the essential terminology and principles of ${skillName}`, completed: true },
          { id: 'c-1-2', text: `Complete 3 fundamental practice exercises or tutorials`, completed: true },
          { id: 'c-1-3', text: `Identify key tools, software, or study references for daily practice`, completed: true },
        ],
        peerExchangeChallenge: `Share 3 fundamental insights about ${skillName} with a study peer on SkillSwap.`,
        keyDeliverable: `A beginner study guide or quick-reference cheatsheet for ${skillName}.`,
      },
      {
        id: `m2-${skillName}`,
        levelNumber: 2,
        levelTitle: 'Advanced Beginner',
        stageName: 'Guided Practice & Real-World Application',
        tagline: `Apply core knowledge to practical assignments and guided exercises`,
        badge: {
          id: `b2-${skillName}`,
          title: `${skillName.split(' ')[0]} Practitioner`,
          tier: 'Silver',
          symbol: '⚡',
          description: `Executed practical exercises and small independent tasks in ${skillName}.`,
          xpReward: 200,
        },
        status: 'in_progress',
        estimatedHours: '16 hrs',
        objectives: [
          { id: 'c-2-1', text: `Complete an independent project or study exercise in ${skillName}`, completed: true },
          { id: 'c-2-2', text: `Identify and fix 3 common mistakes or bottlenecks in your work`, completed: true },
          { id: 'c-2-3', text: `Log at least 6 peer exchange practice hours with another student`, completed: false },
        ],
        peerExchangeChallenge: `Conduct a 30-minute peer exchange session practicing ${skillName} live.`,
        keyDeliverable: `A functional project or structured demonstration showcasing practical mastery.`,
      },
      {
        id: `m3-${skillName}`,
        levelNumber: 3,
        levelTitle: 'Competent',
        stageName: 'Independent Projects & Problem Solving',
        tagline: `Handle complex, unscripted challenges and demonstrate creative problem solving`,
        badge: {
          id: `b3-${skillName}`,
          title: `${skillName.split(' ')[0]} Craftsman`,
          tier: 'Gold',
          symbol: '🎯',
          description: `Capable of working independently on complex projects and solving unforeseen issues.`,
          xpReward: 350,
        },
        status: 'locked',
        estimatedHours: '24 hrs',
        objectives: [
          { id: 'c-3-1', text: `Deliver an end-to-end project or assignment without step-by-step guidance`, completed: false },
          { id: 'c-3-2', text: `Receive a 4.5+ star review from a peer exchange partner`, completed: false },
          { id: 'c-3-3', text: `Refine your technique or workflow for increased speed and consistency`, completed: false },
        ],
        peerExchangeChallenge: `Collaborate with a classmate on a semester project utilizing ${skillName}.`,
        keyDeliverable: `A polished, self-directed deliverable reviewed by a senior peer or tutor.`,
      },
      {
        id: `m4-${skillName}`,
        levelNumber: 4,
        levelTitle: 'Proficient',
        stageName: 'Peer Mentoring & Advanced Optimization',
        tagline: `Mentor junior students and contribute domain knowledge to the SREC community`,
        badge: {
          id: `b4-${skillName}`,
          title: `${skillName.split(' ')[0]} Mentor`,
          tier: 'Platinum',
          symbol: '🤝',
          description: `Actively mentors other students and demonstrates high proficiency in ${skillName}.`,
          xpReward: 500,
        },
        status: 'locked',
        estimatedHours: '30 hrs',
        objectives: [
          { id: 'c-4-1', text: `Conduct at least 3 peer tutoring sessions teaching ${skillName}`, completed: false },
          { id: 'c-4-2', text: `Provide constructive feedback and critique on a peer's work`, completed: false },
          { id: 'c-4-3', text: `Solve advanced or edge-case challenges in ${skillName}`, completed: false },
        ],
        peerExchangeChallenge: `Host a small group study sprint or workshop on SREC SkillSwap.`,
        keyDeliverable: `A curated learning roadmap or tutorial published for fellow students.`,
      },
      {
        id: `m5-${skillName}`,
        levelNumber: 5,
        levelTitle: 'Expert',
        stageName: 'Campus Master & Subject Authority',
        tagline: `Achieve collegiate distinction, lead campus initiatives, and inspire peers`,
        badge: {
          id: `b5-${skillName}`,
          title: `${skillName.split(' ')[0]} Master`,
          tier: 'Diamond',
          symbol: '🏆',
          description: `Highest tier of mastery in ${skillName}, recognized as a campus peer leader.`,
          xpReward: 1000,
        },
        status: 'locked',
        estimatedHours: '40+ hrs',
        objectives: [
          { id: 'c-5-1', text: `Lead a major project, contest entry, or public presentation`, completed: false },
          { id: 'c-5-2', text: `Help 5+ students achieve their learning milestones in ${skillName}`, completed: false },
          { id: 'c-5-3', text: `Earn campus recognition or an official certification in this domain`, completed: false },
        ],
        peerExchangeChallenge: `Lead a department-wide study circle or campus workshop.`,
        keyDeliverable: `A showcase capstone project or comprehensive community masterclass.`,
      },
    ],
  };
};

interface SkillRoadmapProps {
  currentUser: UserProfile;
  initialSkillName?: string;
  onNavigateToCommunity?: () => void;
  isIPhoneMode?: boolean;
}

export const SkillRoadmap: React.FC<SkillRoadmapProps> = ({
  currentUser,
  initialSkillName,
  onNavigateToCommunity,
  isIPhoneMode = false,
}) => {
  // Aggregate all skills associated with this student
  const availableSkillOptions = useMemo(() => {
    const list: { id: string; name: string; category: string }[] = [];

    // Add preset favorites first if relevant
    list.push({ id: 'react-frontend', name: 'React & Modern Frontend', category: 'Programming' });
    list.push({ id: 'python-dsa', name: 'Python & Data Structures', category: 'Programming' });
    list.push({ id: 'ui-ux-figma', name: 'UI/UX Design in Figma', category: 'Design' });

    // Add student's personal skills
    if (currentUser?.detailedSkills) {
      currentUser.detailedSkills.forEach((sk) => {
        if (!list.some((item) => item.name.toLowerCase() === sk.name.toLowerCase())) {
          list.push({
            id: `user-${sk.id}`,
            name: sk.name,
            category: sk.category || 'Programming',
          });
        }
      });
    }

    if (currentUser?.learnSkills) {
      currentUser.learnSkills.forEach((sName, idx) => {
        if (!list.some((item) => item.name.toLowerCase() === sName.toLowerCase())) {
          list.push({
            id: `learn-${idx}`,
            name: sName,
            category: 'Skill',
          });
        }
      });
    }

    if (currentUser?.teachSkills) {
      currentUser.teachSkills.forEach((sName, idx) => {
        if (!list.some((item) => item.name.toLowerCase() === sName.toLowerCase())) {
          list.push({
            id: `teach-${idx}`,
            name: sName,
            category: 'Skill',
          });
        }
      });
    }

    return list;
  }, [currentUser]);

  // Current active skill
  const [selectedSkillName, setSelectedSkillName] = useState<string>(() => {
    if (initialSkillName) return initialSkillName;
    return 'React & Modern Frontend';
  });

  // Keep interactive local state of milestone objectives so student can check off items!
  const [userRoadmapState, setUserRoadmapState] = useState<Record<string, SkillRoadmapDefinition>>(() => {
    return { ...PRESET_ROADMAPS };
  });

  // Selected badge for celebration / inspection modal
  const [inspectedMilestone, setInspectedMilestone] = useState<RoadmapMilestone | null>(null);
  const [activeTabFilter, setActiveTabFilter] = useState<'all' | 'completed' | 'in_progress' | 'locked'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Retrieve current active roadmap
  const activeRoadmap = useMemo(() => {
    // Check if we already have it in userRoadmapState
    const matchKey = Object.keys(userRoadmapState).find(
      (k) => userRoadmapState[k].skillName.toLowerCase() === selectedSkillName.toLowerCase()
    );
    if (matchKey && userRoadmapState[matchKey]) {
      return userRoadmapState[matchKey];
    }

    // Check presets
    const presetKey = Object.keys(PRESET_ROADMAPS).find(
      (k) => PRESET_ROADMAPS[k].skillName.toLowerCase() === selectedSkillName.toLowerCase()
    );
    if (presetKey) {
      return PRESET_ROADMAPS[presetKey];
    }

    // Fallback: generate custom roadmap
    const skillOption = availableSkillOptions.find(
      (opt) => opt.name.toLowerCase() === selectedSkillName.toLowerCase()
    );
    return generateCustomRoadmap(selectedSkillName, skillOption?.category || 'General Skill');
  }, [selectedSkillName, userRoadmapState, availableSkillOptions]);

  // Calculations for current mastery progress
  const masteryStats = useMemo(() => {
    const milestones = activeRoadmap.milestones;
    const completedCount = milestones.filter((m) => m.status === 'completed').length;
    const inProgressIndex = milestones.findIndex((m) => m.status === 'in_progress');
    const currentMilestone = inProgressIndex !== -1 ? milestones[inProgressIndex] : milestones[milestones.length - 1];
    
    // Total objectives across the whole roadmap
    const totalObjectives = milestones.reduce((sum, m) => sum + m.objectives.length, 0);
    const completedObjectives = milestones.reduce(
      (sum, m) => sum + m.objectives.filter((o) => o.completed).length,
      0
    );

    const overallPercent = totalObjectives > 0 ? Math.round((completedObjectives / totalObjectives) * 100) : 0;
    const totalXPEarned = milestones
      .filter((m) => m.status === 'completed')
      .reduce((sum, m) => sum + m.badge.xpReward, 0);

    return {
      completedCount,
      totalMilestones: milestones.length,
      currentMilestone,
      currentLevelNumber: currentMilestone.levelNumber,
      currentLevelTitle: currentMilestone.levelTitle,
      overallPercent,
      completedObjectives,
      totalObjectives,
      totalXPEarned,
    };
  }, [activeRoadmap]);

  // Toggle objective checkbox
  const handleToggleObjective = (milestoneId: string, objectiveId: string) => {
    const roadmapCopy: SkillRoadmapDefinition = JSON.parse(JSON.stringify(activeRoadmap));
    const milestone = roadmapCopy.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return;

    const objective = milestone.objectives.find((o) => o.id === objectiveId);
    if (!objective) return;

    objective.completed = !objective.completed;

    // Check if all objectives in this milestone are now completed
    const allDone = milestone.objectives.every((o) => o.completed);
    const anyDone = milestone.objectives.some((o) => o.completed);

    if (allDone && milestone.status !== 'completed') {
      milestone.status = 'completed';
      milestone.completedDate = 'Just now';
      // Unlock next milestone if locked
      const currentIdx = roadmapCopy.milestones.findIndex((m) => m.id === milestoneId);
      if (currentIdx + 1 < roadmapCopy.milestones.length) {
        if (roadmapCopy.milestones[currentIdx + 1].status === 'locked') {
          roadmapCopy.milestones[currentIdx + 1].status = 'in_progress';
        }
      }
      setToastMessage(`🎉 Congratulations! You unlocked the "${milestone.badge.title}" badge (+${milestone.badge.xpReward} XP)!`);
    } else if (!allDone && milestone.status === 'completed') {
      milestone.status = 'in_progress';
      milestone.completedDate = undefined;
    } else if (anyDone && milestone.status === 'locked') {
      milestone.status = 'in_progress';
    }

    setUserRoadmapState((prev) => ({
      ...prev,
      [activeRoadmap.skillId]: roadmapCopy,
    }));

    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Filtered milestones based on tab
  const displayedMilestones = useMemo(() => {
    if (activeTabFilter === 'all') return activeRoadmap.milestones;
    return activeRoadmap.milestones.filter((m) => m.status === activeTabFilter);
  }, [activeRoadmap, activeTabFilter]);

  // Tier color styling helper
  const getTierStyles = (tier: MilestoneTier) => {
    switch (tier) {
      case 'Bronze':
        return {
          pill: 'bg-amber-100/80 text-amber-800 border-amber-300',
          badgeBg: 'bg-gradient-to-br from-amber-600 via-amber-700 to-amber-900 text-amber-100 shadow-amber-900/20',
          ring: 'border-amber-400',
        };
      case 'Silver':
        return {
          pill: 'bg-slate-100 text-slate-800 border-slate-300',
          badgeBg: 'bg-gradient-to-br from-slate-400 via-slate-600 to-slate-800 text-slate-100 shadow-slate-700/20',
          ring: 'border-slate-400',
        };
      case 'Gold':
        return {
          pill: 'bg-yellow-100 text-yellow-900 border-yellow-300',
          badgeBg: 'bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 text-yellow-950 shadow-yellow-600/30',
          ring: 'border-yellow-400',
        };
      case 'Platinum':
        return {
          pill: 'bg-indigo-100 text-indigo-900 border-indigo-300',
          badgeBg: 'bg-gradient-to-br from-cyan-500 via-indigo-600 to-blue-800 text-white shadow-indigo-600/30',
          ring: 'border-indigo-400',
        };
      case 'Diamond':
        return {
          pill: 'bg-purple-100 text-purple-900 border-purple-300',
          badgeBg: 'bg-gradient-to-br from-fuchsia-500 via-purple-600 to-indigo-900 text-white shadow-purple-600/30',
          ring: 'border-purple-400',
        };
    }
  };

  return (
    <div
      id="skill-roadmap-container"
      className={`bg-white rounded-3xl ${
        isIPhoneMode ? 'p-3 sm:p-5 space-y-5' : 'p-6 sm:p-8 space-y-8'
      } border border-slate-200/80 shadow-xs w-full max-w-full overflow-hidden`}
    >
      {/* Toast Notification for Milestone Completion */}
      {toastMessage && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 p-4 rounded-2xl bg-indigo-950 text-white shadow-2xl border border-indigo-500/40 flex items-center gap-3 animate-in slide-in-from-top duration-300">
          <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="text-xs sm:text-sm font-semibold">{toastMessage}</div>
        </div>
      )}

      {/* Header and Skill Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6 pb-5 border-b border-slate-100">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-2">
            <Compass className="w-3.5 h-3.5 text-indigo-600" />
            <span>Interactive Skill Roadmap</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>Novice to Expert Journey</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
              5 Mastery Levels
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
            {activeRoadmap.description}
          </p>
        </div>

        {/* Skill Selector Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 shrink-0">
          <label htmlFor="skill-selector-dropdown" className="text-xs font-bold text-slate-600 shrink-0">
            Roadmap for:
          </label>
          <div className="relative">
            <select
              id="skill-selector-dropdown"
              value={selectedSkillName}
              onChange={(e) => setSelectedSkillName(e.target.value)}
              className="w-full sm:w-auto appearance-none bg-slate-50 hover:bg-slate-100/80 border border-slate-200 text-slate-800 text-xs sm:text-sm font-bold py-2.5 pl-3.5 pr-8 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer transition-colors shadow-2xs"
            >
              {availableSkillOptions.map((opt) => (
                <option key={opt.id} value={opt.name}>
                  {opt.name} ({opt.category})
                </option>
              ))}
            </select>
            <ChevronRight className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none rotate-90" />
          </div>
        </div>
      </div>

      {/* High-Level Mastery Summary Card */}
      <div className={`bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl ${isIPhoneMode ? 'p-4 sm:p-6' : 'p-6'} text-white shadow-xl relative overflow-hidden`}>
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          {/* Current Level Status */}
          <div className="md:col-span-5 space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-xl bg-indigo-500/30 border border-indigo-400/30 text-indigo-300 text-xs font-mono font-bold">
                LEVEL {masteryStats.currentLevelNumber} OF {masteryStats.totalMilestones}
              </span>
              <span className="text-xs text-slate-300 font-medium">
                Current Rank: <strong className="text-white">{masteryStats.currentLevelTitle}</strong>
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {activeRoadmap.skillName}
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              Next milestone unlock: <strong className="text-amber-300">{masteryStats.currentMilestone.badge.title}</strong> badge ({masteryStats.currentMilestone.objectives.filter(o => o.completed).length}/{masteryStats.currentMilestone.objectives.length} objectives completed).
            </p>
          </div>

          {/* Progress Bar & Badges Unlocked Counter */}
          <div className="md:col-span-7 bg-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/10 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-200 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-indigo-300" />
                <span>Roadmap Completion</span>
              </span>
              <span className="text-emerald-300 font-mono text-sm">{masteryStats.overallPercent}%</span>
            </div>

            <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden p-0.5">
              <div
                className="bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400 h-full rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${masteryStats.overallPercent}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="bg-white/5 rounded-xl py-2 px-1">
                <div className="text-sm sm:text-lg font-black text-amber-300 flex items-center justify-center gap-1">
                  <Award className="w-4 h-4" />
                  <span>{masteryStats.completedCount}/{masteryStats.totalMilestones}</span>
                </div>
                <div className="text-[9px] sm:text-[10px] text-slate-300 uppercase tracking-wider font-semibold">Badges</div>
              </div>

              <div className="bg-white/5 rounded-xl py-2 px-1">
                <div className="text-sm sm:text-lg font-black text-cyan-300 flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{masteryStats.completedObjectives}/{masteryStats.totalObjectives}</span>
                </div>
                <div className="text-[9px] sm:text-[10px] text-slate-300 uppercase tracking-wider font-semibold">Done</div>
              </div>

              <div className="bg-white/5 rounded-xl py-2 px-1">
                <div className="text-sm sm:text-lg font-black text-purple-300 flex items-center justify-center gap-1">
                  <Sparkles className="w-4 h-4" />
                  <span>+{masteryStats.totalXPEarned}</span>
                </div>
                <div className="text-[9px] sm:text-[10px] text-slate-300 uppercase tracking-wider font-semibold">XP</div>
              </div>
            </div>
          </div>
        </div>

        {/* Ambient background blur elements */}
        <div className="absolute -right-16 -top-16 w-56 h-56 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-56 h-56 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Filter Tabs for Stages: Smooth horizontal scroll on mobile, no broken text lines */}
      <div className="flex flex-col gap-2 w-full">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl overflow-x-auto scrollbar-none py-1.5 px-1.5 max-w-full">
          <button
            type="button"
            onClick={() => setActiveTabFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTabFilter === 'all'
                ? 'bg-white text-indigo-700 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            All 5 Stages
          </button>
          <button
            type="button"
            onClick={() => setActiveTabFilter('in_progress')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTabFilter === 'in_progress'
                ? 'bg-white text-indigo-700 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Active In Progress
          </button>
          <button
            type="button"
            onClick={() => setActiveTabFilter('completed')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTabFilter === 'completed'
                ? 'bg-white text-indigo-700 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Unlocked Badges ({masteryStats.completedCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTabFilter('locked')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTabFilter === 'locked'
                ? 'bg-white text-indigo-700 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Upcoming Milestones
          </button>
        </div>

        <div className="text-[11px] text-slate-400 font-medium px-1">
          Click on any badge to inspect reward criteria
        </div>
      </div>

      {/* Visual Roadmap Stepped Track */}
      <div className="relative space-y-5 sm:space-y-6 w-full max-w-full">
        {/* Connecting Vertical Track on medium+ screens */}
        <div className="hidden md:block absolute left-8 top-10 bottom-10 w-0.5 bg-slate-200 z-0" />

        {displayedMilestones.map((milestone) => {
          const tierStyle = getTierStyles(milestone.badge.tier);
          const isCompleted = milestone.status === 'completed';
          const isInProgress = milestone.status === 'in_progress';
          const isLocked = milestone.status === 'locked';

          return (
            <div
              key={milestone.id}
              id={`roadmap-step-${milestone.levelNumber}`}
              className={`relative z-10 rounded-2xl sm:rounded-3xl ${
                isIPhoneMode ? 'p-3.5 sm:p-5' : 'p-5 sm:p-7'
              } border transition-all w-full max-w-full overflow-hidden ${
                isCompleted
                  ? 'bg-slate-50/70 border-emerald-200 hover:border-emerald-300'
                  : isInProgress
                  ? 'bg-indigo-50/40 border-indigo-300 shadow-md ring-1 ring-indigo-200'
                  : 'bg-white border-slate-200/70 opacity-85'
              }`}
            >
              <div className={`flex ${isIPhoneMode ? 'flex-col' : 'flex-col md:flex-row md:items-start'} gap-4 sm:gap-5 w-full min-w-0`}>
                {/* Left/Top: Milestone Level & Badge Symbol Node */}
                <div className={`flex ${isIPhoneMode ? 'flex-row items-center justify-between' : 'md:flex-col items-center'} gap-3 shrink-0`}>
                  {/* Badge Circle Button */}
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setInspectedMilestone(milestone)}
                      className={`relative ${isIPhoneMode ? 'w-12 h-12 text-xl rounded-xl' : 'w-16 h-16 text-2xl rounded-2xl'} flex items-center justify-center shadow-md transition-transform hover:scale-105 cursor-pointer shrink-0 ${
                        tierStyle.badgeBg
                      } ${isLocked ? 'grayscale opacity-60' : ''}`}
                      title={`Click to inspect ${milestone.badge.title}`}
                    >
                      <span>{milestone.badge.symbol}</span>
                      {isCompleted && (
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs border-2 border-white">
                          <CheckCircle2 className="w-3 h-3" />
                        </div>
                      )}
                      {isLocked && (
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-700 text-white flex items-center justify-center shadow-xs border-2 border-white">
                          <Lock className="w-3 h-3" />
                        </div>
                      )}
                      {isInProgress && (
                        <div className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-indigo-600 text-white text-[8px] font-bold uppercase tracking-wider animate-pulse shadow-xs">
                          Active
                        </div>
                      )}
                    </button>

                    <div className="text-left">
                      <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
                        Level {milestone.levelNumber}
                      </span>
                      <span className="text-xs font-black text-slate-900 block">
                        {milestone.levelTitle}
                      </span>
                    </div>
                  </div>

                  {isIPhoneMode && (
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border shrink-0 ${tierStyle.pill}`}
                    >
                      {milestone.badge.tier} Badge
                    </span>
                  )}
                </div>

                {/* Right/Body: Stage Content, Objectives & Challenges */}
                <div className="flex-1 min-w-0 space-y-3.5 w-full">
                  {/* Stage Title and Status Header */}
                  <div className="flex flex-col gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h4 className="text-base sm:text-lg font-black text-slate-900 break-words leading-tight">
                          {milestone.stageName}
                        </h4>
                        {!isIPhoneMode && (
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${tierStyle.pill}`}
                          >
                            {milestone.badge.tier} Badge
                          </span>
                        )}
                        {isCompleted && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Completed ({milestone.completedDate || 'Unlocked'})
                          </span>
                        )}
                        {isInProgress && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 flex items-center gap-1">
                            <Zap className="w-3 h-3 text-indigo-600" />
                            In Progress
                          </span>
                        )}
                        {isLocked && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 flex items-center gap-1">
                            <Lock className="w-3 h-3 text-slate-500" />
                            Locked
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">{milestone.tagline}</p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      <span className="text-xs text-slate-600 flex items-center gap-1 font-semibold bg-white px-2.5 py-1 rounded-xl border border-slate-200/80 shadow-2xs">
                        <Clock className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Est: {milestone.estimatedHours}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setInspectedMilestone(milestone)}
                        className="text-xs font-bold text-indigo-700 hover:text-indigo-900 bg-white hover:bg-indigo-50 px-2.5 py-1 rounded-xl border border-indigo-200/80 transition-colors cursor-pointer shadow-2xs flex items-center gap-1"
                      >
                        <Award className="w-3.5 h-3.5 text-amber-500" />
                        <span>Badge Details</span>
                      </button>
                    </div>
                  </div>

                  {/* Interactive Objectives Checklist */}
                  <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/80 shadow-2xs space-y-2.5 w-full min-w-0">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800 gap-2 flex-wrap">
                      <span className="flex items-center gap-1.5">
                        <Target className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>Milestone Learning Objectives:</span>
                      </span>
                      <span className="text-indigo-700 font-mono text-[11px] font-extrabold">
                        {milestone.objectives.filter((o) => o.completed).length} of {milestone.objectives.length} done
                      </span>
                    </div>

                    <div className="space-y-1.5 w-full">
                      {milestone.objectives.map((obj) => (
                        <div
                          key={obj.id}
                          onClick={() => handleToggleObjective(milestone.id, obj.id)}
                          className={`p-2 rounded-xl flex items-start gap-2.5 transition-colors cursor-pointer text-xs ${
                            obj.completed
                              ? 'bg-emerald-50/80 border border-emerald-100/80'
                              : 'bg-slate-50 hover:bg-indigo-50/60 border border-slate-100'
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                              obj.completed
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'border-slate-300 bg-white hover:border-indigo-400'
                            }`}
                          >
                            {obj.completed && <CheckCircle2 className="w-3 h-3" />}
                          </div>
                          <span
                            className={`break-words min-w-0 flex-1 leading-snug ${
                              obj.completed
                                ? 'line-through text-slate-500 font-medium'
                                : 'text-slate-800 font-semibold'
                            }`}
                          >
                            {obj.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Callouts: Peer Challenge & Deliverable */}
                  <div className={`grid ${isIPhoneMode ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'} gap-2.5 text-xs w-full min-w-0`}>
                    {/* Peer Exchange Challenge */}
                    <div className="p-3 rounded-2xl bg-indigo-50/80 border border-indigo-100 flex items-start gap-2.5 min-w-0">
                      <Users className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <span className="font-extrabold text-indigo-950 block mb-0.5">SREC Peer Activity</span>
                        <p className="text-indigo-900 font-medium leading-relaxed break-words">{milestone.peerExchangeChallenge}</p>
                      </div>
                    </div>

                    {/* Key Deliverable */}
                    <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-100 flex items-start gap-2.5 min-w-0">
                      <Star className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <span className="font-extrabold text-amber-950 block mb-0.5">Key Deliverable</span>
                        <p className="text-amber-900 font-medium leading-relaxed break-words">{milestone.keyDeliverable}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Milestone Badge Inspection Modal */}
      {inspectedMilestone && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-6">
            {/* Modal Header Banner */}
            <div className={`p-6 text-center text-white ${getTierStyles(inspectedMilestone.badge.tier).badgeBg}`}>
              <div className="w-20 h-20 rounded-3xl mx-auto flex items-center justify-center text-4xl shadow-xl bg-white/20 backdrop-blur-md mb-3 border border-white/30">
                {inspectedMilestone.badge.symbol}
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/20 text-xs font-bold uppercase tracking-wider mb-1">
                <span>{inspectedMilestone.badge.tier} Milestone Badge</span>
              </div>
              <h3 className="text-2xl font-black">{inspectedMilestone.badge.title}</h3>
              <p className="text-xs text-white/80 mt-1 font-mono">
                Level {inspectedMilestone.levelNumber} • {inspectedMilestone.levelTitle}
              </p>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 leading-relaxed">
                <span className="font-bold block text-slate-900 mb-1">Badge Overview:</span>
                {inspectedMilestone.badge.description}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Status</span>
                  <span className="font-bold text-slate-900 capitalize flex items-center gap-1">
                    {inspectedMilestone.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                    {inspectedMilestone.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">XP Reward</span>
                  <span className="font-bold text-purple-700">+{inspectedMilestone.badge.xpReward} Points</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Estimated Study Time</span>
                  <span className="font-bold text-slate-900">{inspectedMilestone.estimatedHours}</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Key Challenge</span>
                  <span className="font-bold text-indigo-700 text-right max-w-[200px] truncate">
                    {inspectedMilestone.peerExchangeChallenge}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center gap-3">
                {onNavigateToCommunity && (
                  <button
                    type="button"
                    onClick={() => {
                      setInspectedMilestone(null);
                      onNavigateToCommunity();
                    }}
                    className="flex-1 py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-2xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Trophy className="w-4 h-4 text-amber-500" />
                    <span>View Campus Leaderboard</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setInspectedMilestone(null)}
                  className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-2xl transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
