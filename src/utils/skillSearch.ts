import { Student, SkillCategory } from '../types';

export type SkillSearchScope = 'all' | 'teach' | 'learn';

// Synonym and acronym dictionary for campus peer learning
const SKILL_SYNONYMS: Record<string, string[]> = {
  dsa: ['data structures', 'algorithms', 'trees', 'graphs', 'dynamic programming'],
  'data structures': ['dsa', 'algorithms', 'c++', 'java'],
  algorithms: ['dsa', 'data structures', 'problem solving', 'competitive programming'],
  'c++': ['cpp', 'c++ programming', 'stl', 'pointers'],
  cpp: ['c++', 'c++ programming', 'stl'],
  python: ['python', 'pandas', 'numpy', 'scripting', 'django', 'flask'],
  ml: ['machine learning', 'data science', 'pandas', 'numpy', 'ai', 'deep learning'],
  'machine learning': ['ml', 'data science', 'pandas', 'scikit-learn', 'deep learning', 'ai'],
  ai: ['artificial intelligence', 'machine learning', 'deep learning', 'nlp'],
  'artificial intelligence': ['ai', 'machine learning', 'deep learning'],
  ui: ['ui/ux', 'ux', 'figma', 'user interface', 'design system', 'wireframe'],
  ux: ['ui/ux', 'ui', 'user experience', 'figma', 'prototyping', 'wireframe'],
  'ui/ux': ['figma', 'ui', 'ux', 'user interface', 'prototyping', 'design tokens'],
  figma: ['ui/ux', 'prototyping', 'design', 'wireframe', 'auto-layout'],
  react: ['react.js', 'reactjs', 'frontend', 'tailwind', 'javascript', 'hooks'],
  'react.js': ['react', 'reactjs', 'frontend', 'tailwind', 'hooks'],
  frontend: ['react', 'html', 'css', 'tailwind', 'javascript', 'web development'],
  web: ['web development', 'frontend', 'backend', 'full-stack', 'react', 'html', 'css'],
  'web dev': ['web development', 'frontend', 'react', 'html', 'css'],
  'web development': ['react', 'frontend', 'html', 'css', 'javascript', 'tailwind'],
  tailwind: ['tailwind css', 'css', 'styling', 'frontend', 'react'],
  css: ['tailwind', 'tailwind css', 'styling', 'responsive'],
  js: ['javascript', 'es6', 'react', 'typescript', 'frontend'],
  javascript: ['js', 'es6', 'react', 'typescript', 'frontend'],
  ts: ['typescript', 'javascript', 'react'],
  typescript: ['ts', 'javascript', 'react'],
  git: ['git version control', 'github', 'version control', 'commits', 'branching'],
  github: ['git', 'git version control', 'open source', 'pull requests'],
  sql: ['mysql', 'database', 'postgresql', 'queries', 'rdbms'],
  mysql: ['sql', 'database', 'queries', 'schema'],
  java: ['java core', 'oop', 'object oriented', 'backend'],
  german: ['conversational german', 'german grammar', 'goethe', 'deutsch'],
  french: ['conversational french', 'french pronunciation', 'delf', 'français'],
  japanese: ['japanese basics', 'hiragana', 'katakana', 'jlpt', 'nihongo'],
  english: ['business english', 'ielts', 'toefl', 'public speaking', 'communication'],
  guitar: ['acoustic guitar', 'guitar chords', 'fingerstyle', 'music theory'],
  'acoustic guitar': ['guitar', 'chords', 'fingerstyle'],
  music: ['guitar', 'vocals', 'keyboard', 'synthesizer', 'carnatic', 'fl studio'],
  carnatic: ['carnatic classical vocals', 'ragas', 'swaras', 'shruti', 'classical music'],
  vocals: ['carnatic', 'singing', 'voice', 'pitch'],
  keyboard: ['synthesizer', 'piano', 'midi', 'chords', 'fl studio'],
  chess: ['chess openings', 'tactics', 'endgame', 'lichess', 'defense'],
  badminton: ['badminton footwork', 'smash', 'drop shot', 'racket'],
  sports: ['chess', 'badminton', 'table tennis', 'fitness'],
  photography: ['dslr', 'lightroom', 'portrait', 'camera', 'videography', 'iso', 'aperture'],
  photo: ['photography', 'dslr', 'camera', 'lightroom'],
  dslr: ['photography', 'camera', 'manual mode', 'lightroom'],
  videography: ['video editing', 'reels', 'capcut', 'premiere', 'cinematic'],
  robotics: ['arduino', 'esp32', 'iot', 'sensors', 'embedded', 'circuits'],
  arduino: ['robotics', 'iot', 'esp32', 'sensors', 'circuits'],
  iot: ['esp32', 'arduino', 'sensors', 'robotics'],
  math: ['calculus', 'linear algebra', 'engineering mathematics', 'differential equations'],
  calculus: ['math', 'mathematics', 'derivatives', 'integrals', 'calculus i & ii'],
  'linear algebra': ['matrices', 'vectors', 'eigenvalues', 'math'],
  finance: ['personal finance', 'budgeting', 'investing', 'mutual funds', 'excel'],
  speaking: ['public speaking', 'presentation', 'debate', 'communication'],
  presentation: ['public speaking', 'slide design', 'powerpoint', 'keynote', 'pitching'],
};

/**
 * Normalizes query string and breaks it into semantic tokens
 */
export function tokenizeQuery(query: string): string[] {
  if (!query) return [];
  // Split on punctuation, '&', '+', '/', ',', and whitespace
  const rawTokens = query
    .toLowerCase()
    .replace(/[&/\\#,+()$~%.'":*?<>{}]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  const tokenSet = new Set<string>();
  rawTokens.forEach((t) => tokenSet.add(t));

  // Add synonyms
  const rawFull = query.trim().toLowerCase();
  if (SKILL_SYNONYMS[rawFull]) {
    SKILL_SYNONYMS[rawFull].forEach((syn) => tokenSet.add(syn.toLowerCase()));
  }
  rawTokens.forEach((t) => {
    if (SKILL_SYNONYMS[t]) {
      SKILL_SYNONYMS[t].forEach((syn) => tokenSet.add(syn.toLowerCase()));
    }
  });

  return Array.from(tokenSet);
}

/**
 * Check if a specific skill tag matches the search term
 */
export function isSkillMatching(skillName: string, query: string): boolean {
  if (!query || !query.trim() || !skillName) return false;
  const sName = skillName.toLowerCase();
  const qClean = query.trim().toLowerCase();

  // Direct substring or inclusion
  if (sName.includes(qClean) || qClean.includes(sName)) return true;

  const tokens = tokenizeQuery(query);
  return tokens.some((token) => {
    if (token.length < 2) return false;
    return sName.includes(token);
  });
}

export interface StudentSkillSearchResult {
  student: Student;
  score: number;
  matchedTeachSkills: string[];
  matchedLearnSkills: string[];
  matchHighlightText?: string;
  isExactSkillMatch: boolean;
}

/**
 * Searches and scores students for a skill query with scope options
 */
export function searchStudentsBySkills(
  students: Student[],
  query: string,
  scope: SkillSearchScope = 'all'
): StudentSkillSearchResult[] {
  if (!Array.isArray(students)) return [];
  const qTrim = (query || '').trim().toLowerCase();

  return students
    .map((student) => {
      let score = 0;
      const matchedTeachSkills: string[] = [];
      const matchedLearnSkills: string[] = [];
      let isExactSkillMatch = false;

      if (!qTrim) {
        return {
          student,
          score: 0,
          matchedTeachSkills: [],
          matchedLearnSkills: [],
          isExactSkillMatch: false,
        };
      }

      const tokens = tokenizeQuery(qTrim);

      // Check teachSkills
      (student.teachSkills || []).forEach((skill) => {
        const sLower = skill.toLowerCase();
        if (sLower === qTrim || qTrim === sLower) {
          score += 100;
          matchedTeachSkills.push(skill);
          isExactSkillMatch = true;
        } else if (sLower.includes(qTrim) || qTrim.includes(sLower)) {
          score += 60;
          matchedTeachSkills.push(skill);
        } else {
          // Check token matches
          const matchesAnyToken = tokens.some((t) => t.length > 1 && sLower.includes(t));
          if (matchesAnyToken) {
            score += 35;
            matchedTeachSkills.push(skill);
          }
        }
      });

      // Check learnSkills
      (student.learnSkills || []).forEach((skill) => {
        const sLower = skill.toLowerCase();
        if (sLower === qTrim || qTrim === sLower) {
          score += 50;
          matchedLearnSkills.push(skill);
          isExactSkillMatch = true;
        } else if (sLower.includes(qTrim) || qTrim.includes(sLower)) {
          score += 30;
          matchedLearnSkills.push(skill);
        } else {
          const matchesAnyToken = tokens.some((t) => t.length > 1 && sLower.includes(t));
          if (matchesAnyToken) {
            score += 20;
            matchedLearnSkills.push(skill);
          }
        }
      });

      // Check bio & category
      const bioLower = (student.bio || '').toLowerCase();
      const catLower = (student.category || '').toLowerCase();
      const nameLower = (student.name || '').toLowerCase();
      const rollLower = (student.rollNumber || '').toLowerCase();

      if (catLower.includes(qTrim) || qTrim.includes(catLower)) {
        score += 25;
      }
      if (bioLower.includes(qTrim)) {
        score += 20;
      }
      if (nameLower.includes(qTrim)) {
        score += 50;
      }
      if (rollLower.includes(qTrim)) {
        score += 60;
      }

      // Check tokens in bio/name
      tokens.forEach((t) => {
        if (t.length > 2) {
          if (bioLower.includes(t)) score += 5;
          if (catLower.includes(t)) score += 10;
        }
      });

      // Filter by scope
      if (scope === 'teach' && matchedTeachSkills.length === 0) {
        // If searching specifically for teachers, must have matched teach skill
        score = 0;
      } else if (scope === 'learn' && matchedLearnSkills.length === 0) {
        // If searching specifically for learners/swap partners, must have matched learn skill
        score = 0;
      }

      // Generate human-friendly match highlight
      let matchHighlightText: string | undefined;
      if (matchedTeachSkills.length > 0) {
        matchHighlightText = `Teaches: ${matchedTeachSkills.slice(0, 2).join(', ')}`;
      } else if (matchedLearnSkills.length > 0) {
        matchHighlightText = `Wants to Learn: ${matchedLearnSkills.slice(0, 2).join(', ')}`;
      } else if (nameLower.includes(qTrim)) {
        matchHighlightText = `Matched student name`;
      }

      return {
        student,
        score,
        matchedTeachSkills,
        matchedLearnSkills,
        matchHighlightText,
        isExactSkillMatch,
      };
    })
    .filter((res) => res.score > 0)
    .sort((a, b) => b.score - a.score);
}

/**
 * Top suggested skills for quick discovery tags
 */
export const POPULAR_SKILL_SEARCH_TAGS = [
  { label: 'Python', query: 'Python', icon: '🐍', category: 'Programming' as SkillCategory },
  { label: 'React.js', query: 'React', icon: '⚛️', category: 'Programming' as SkillCategory },
  { label: 'Data Structures (DSA)', query: 'Data Structures', icon: '🌲', category: 'Programming' as SkillCategory },
  { label: 'C++ Programming', query: 'C++', icon: '⚡', category: 'Programming' as SkillCategory },
  { label: 'UI/UX & Figma', query: 'Figma', icon: '🎨', category: 'Design' as SkillCategory },
  { label: 'Machine Learning', query: 'Machine Learning', icon: '🤖', category: 'Programming' as SkillCategory },
  { label: 'German', query: 'German', icon: '🇩🇪', category: 'Languages' as SkillCategory },
  { label: 'French', query: 'French', icon: '🇫🇷', category: 'Languages' as SkillCategory },
  { label: 'Acoustic Guitar', query: 'Guitar', icon: '🎸', category: 'Music' as SkillCategory },
  { label: 'Carnatic Vocals', query: 'Carnatic', icon: '🎵', category: 'Music' as SkillCategory },
  { label: 'Chess Strategy', query: 'Chess', icon: '♟️', category: 'Sports' as SkillCategory },
  { label: 'Badminton', query: 'Badminton', icon: '🏸', category: 'Sports' as SkillCategory },
  { label: 'Photography & DSLR', query: 'Photography', icon: '📷', category: 'Photography' as SkillCategory },
  { label: 'Arduino & IoT', query: 'Arduino', icon: '🔌', category: 'Other Skills' as SkillCategory },
  { label: 'Public Speaking', query: 'Public Speaking', icon: '🎙️', category: 'Communication' as SkillCategory },
  { label: 'Calculus & Linear Algebra', query: 'Calculus', icon: '📐', category: 'Academics' as SkillCategory },
];
