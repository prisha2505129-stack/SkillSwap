export type ThemeId = 'indigo' | 'emerald' | 'ocean' | 'sunset' | 'rose' | 'dark';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  badge: string;
  description: string;
  primaryColor: string;
  gradientClass: string;
  previewBg: string;
  previewBorder: string;
  textColor: string;
  isDark?: boolean;
}

export const THEMES: ThemeOption[] = [
  {
    id: 'indigo',
    name: 'Classic Indigo',
    badge: 'Default',
    description: 'Royal Indigo & Violet university academic styling',
    primaryColor: '#4f46e5',
    gradientClass: 'from-indigo-600 to-purple-600',
    previewBg: 'bg-indigo-600',
    previewBorder: 'border-indigo-300',
    textColor: 'text-indigo-600',
  },
  {
    id: 'emerald',
    name: 'Emerald Mint',
    badge: 'Campus',
    description: 'Fresh campus green & forest mint botanical vibe',
    primaryColor: '#059669',
    gradientClass: 'from-emerald-600 to-teal-700',
    previewBg: 'bg-emerald-600',
    previewBorder: 'border-emerald-300',
    textColor: 'text-emerald-600',
  },
  {
    id: 'ocean',
    name: 'Ocean Azure',
    badge: 'Modern',
    description: 'Cool sky blue, azure & deep marine digital tone',
    primaryColor: '#0284c7',
    gradientClass: 'from-sky-600 to-blue-700',
    previewBg: 'bg-sky-600',
    previewBorder: 'border-sky-300',
    textColor: 'text-sky-600',
  },
  {
    id: 'sunset',
    name: 'Sunset Amber',
    badge: 'Warm',
    description: 'Warm amber, golden apricot & glowing coral accents',
    primaryColor: '#d97706',
    gradientClass: 'from-amber-600 to-orange-600',
    previewBg: 'bg-amber-600',
    previewBorder: 'border-amber-300',
    textColor: 'text-amber-600',
  },
  {
    id: 'rose',
    name: 'Rose Velvet',
    badge: 'Creative',
    description: 'Vibrant ruby, berry rose & magenta modern flair',
    primaryColor: '#e11d48',
    gradientClass: 'from-rose-600 to-pink-600',
    previewBg: 'bg-rose-600',
    previewBorder: 'border-rose-300',
    textColor: 'text-rose-600',
  },
  {
    id: 'dark',
    name: 'Midnight Dark',
    badge: 'Dark Mode',
    description: 'Sleek dark obsidian canvas with eye-friendly contrast',
    primaryColor: '#6366f1',
    gradientClass: 'from-slate-800 to-slate-900',
    previewBg: 'bg-slate-900',
    previewBorder: 'border-indigo-500',
    textColor: 'text-indigo-400',
    isDark: true,
  },
];
