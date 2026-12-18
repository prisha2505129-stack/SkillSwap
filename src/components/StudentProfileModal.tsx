import React, { useState } from 'react';
import {
  X,
  Star,
  Sparkles,
  Calendar,
  Clock,
  Send,
  MessageSquare,
  CheckCircle2,
  GraduationCap,
  Award,
  BookOpen,
  Phone,
  Mail,
  Hash,
  Layers,
  Copy,
  Check,
  Video,
  MapPin,
  Code,
  Rocket,
  Zap,
  Target,
  Laptop,
} from 'lucide-react';
import { Student, LearningMethod, UserProfile } from '../types';
import { getFormatConfig } from '../data/learningFormats';

interface StudentProfileModalProps {
  student: Student | null;
  currentUser?: UserProfile;
  onClose: () => void;
  onRequestExchange: (student: Student) => void;
  onChatWithStudent?: (student: Student) => void;
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  student,
  currentUser,
  onClose,
  onRequestExchange,
  onChatWithStudent,
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!student) return null;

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

  const getStudentVenueOrTool = (s: Student): string => {
    if (s.preferredVenueOrTool) return s.preferredVenueOrTool;
    if (s.category === 'Programming') return 'VS Code Live Share & Tech Park Lab';
    if (s.category === 'Academics') return 'SREC Central Library (2nd Floor Discussion Zone)';
    return 'Google Meet & Campus Library';
  };

  const getStudentModality = (s: Student): string => {
    if (s.learningStyle) return s.learningStyle;
    if (s.category === 'Programming') return 'Hands-on Practice & Live Coding';
    if (s.category === 'Design') return 'Visual Walkthrough & Diagrams';
    if (s.category === 'Academics') return 'Interactive Q&A & Flashcards';
    return 'Hands-on Practice & Live Coding';
  };

  const getFormatIcon = (iconName: string) => {
    switch (iconName) {
      case 'video':
        return <Video className="w-3.5 h-3.5" />;
      case 'map-pin':
        return <MapPin className="w-3.5 h-3.5" />;
      case 'code':
        return <Code className="w-3.5 h-3.5" />;
      case 'message-square':
        return <MessageSquare className="w-3.5 h-3.5" />;
      case 'rocket':
        return <Rocket className="w-3.5 h-3.5" />;
      case 'zap':
        return <Zap className="w-3.5 h-3.5" />;
      default:
        return <Video className="w-3.5 h-3.5" />;
    }
  };

  const formats = getStudentFormats(student);
  const venueOrTool = getStudentVenueOrTool(student);
  const modality = getStudentModality(student);

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-8">
        {/* Banner Header */}
        <div className="h-28 theme-hero-banner bg-indigo-700 relative p-4 flex justify-between items-start">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-semibold">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Student Peer Profile</span>
          </span>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Content Container */}
        <div className="px-6 sm:px-8 pb-8 pt-0">
          {/* Avatar and Basic Header Info */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 mb-6">
            <div className="flex items-end gap-4">
              <div className="relative">
                <img
                  src={student.avatar}
                  alt={student.name}
                  className="w-24 h-24 rounded-3xl object-cover ring-4 ring-white shadow-md bg-white"
                />
                <span
                  className={`absolute bottom-1 right-1 w-4 h-4 rounded-full ring-2 ring-white ${
                    student.status === 'online'
                      ? 'bg-emerald-500'
                      : student.status === 'busy'
                      ? 'bg-amber-500'
                      : 'bg-slate-400'
                  }`}
                  title={`Status: ${student.status}`}
                />
              </div>

              <div className="pb-1">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">
                  {student.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 font-medium">{student.college}</p>
                <p className="text-xs text-slate-400">{student.year}</p>
              </div>
            </div>

            {/* Rating pill */}
            <div className="flex sm:flex-col items-center sm:items-end gap-2 sm:gap-1 bg-slate-50 sm:bg-transparent p-3 sm:p-0 rounded-2xl">
              <div className="flex items-center gap-1.5 text-amber-500 font-bold text-sm">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>{student.rating} / 5.0</span>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                {student.reviewsCount} peer reviews • {student.sessionsHelped} swaps
              </span>
            </div>
          </div>

          {/* SREC Student Academic & Contact Info Card */}
          <div className="mb-6 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {student.rollNumber && (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-indigo-100/80 shadow-2xs">
                <div className="flex items-center gap-2">
                  <Hash className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Roll Number</span>
                    <span className="font-bold text-slate-800 font-mono">{student.rollNumber}</span>
                  </div>
                </div>
                <button
                  onClick={() => copyToClipboard(student.rollNumber || '', 'roll')}
                  title="Copy Roll Number"
                  className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  {copiedField === 'roll' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            )}

            {student.email && (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-indigo-100/80 shadow-2xs">
                <div className="flex items-center gap-2 min-w-0 flex-1 mr-2">
                  <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">College Email</span>
                    <a
                      href={`mailto:${student.email}`}
                      className="font-semibold text-indigo-600 hover:underline truncate block"
                    >
                      {student.email}
                    </a>
                  </div>
                </div>
                <button
                  onClick={() => copyToClipboard(student.email || '', 'email')}
                  title="Copy Email ID"
                  className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  {copiedField === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            )}

            {student.mobileNumber && (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-indigo-100/80 shadow-2xs">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Mobile Number</span>
                    <a
                      href={`tel:${student.mobileNumber}`}
                      className="font-bold text-slate-800 hover:text-indigo-600 font-mono"
                    >
                      {student.mobileNumber}
                    </a>
                  </div>
                </div>
                <button
                  onClick={() => copyToClipboard(student.mobileNumber || '', 'phone')}
                  title="Copy Phone Number"
                  className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  {copiedField === 'phone' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            )}
          </div>

          {/* Quick Details Chips */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <Clock className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>
                <strong>Availability:</strong> {student.availability}
              </span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Award className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>
                <strong>Skill Level:</strong> {student.skillLevel} Proficiency
              </span>
            </div>
          </div>

          {/* Bio Section */}
          <div className="mb-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">About & Bio</h3>
            <p className="text-sm text-slate-700 leading-relaxed bg-white border border-slate-100 p-4 rounded-2xl shadow-2xs">
              {student.bio}
            </p>
          </div>

          {/* Preferred Learning Formats & Collaboration Preferences */}
          <div className="mb-6 p-4.5 rounded-2xl bg-gradient-to-br from-slate-50 via-indigo-50/20 to-purple-50/30 border border-indigo-100/80 shadow-2xs">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Laptop className="w-4 h-4 text-indigo-600" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Preferred Learning Formats & Study Habits
                </h3>
              </div>
              <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                Peer Preferences
              </span>
            </div>

            {/* Accepted Formats Chips */}
            <div className="flex flex-wrap gap-2 mb-3">
              {formats.map((fmt) => {
                const conf = getFormatConfig(fmt);
                return (
                  <div
                    key={fmt}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border ${conf.badgeColor} shadow-2xs`}
                  >
                    {getFormatIcon(conf.iconName)}
                    <span>{conf.name}</span>
                    <span className="text-[10px] opacity-75 ml-0.5 font-normal">
                      ({conf.recommendedDuration})
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Study Style & Preferred Venue Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1 border-t border-indigo-100/60">
              <div className="flex items-center gap-2 p-2 rounded-xl bg-white/80 border border-slate-200/60">
                <Target className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Modality</span>
                  <span className="font-semibold text-slate-800 text-[11px] truncate block">
                    {modality}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-xl bg-white/80 border border-slate-200/60">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Preferred Location / Tool</span>
                  <span className="font-semibold text-slate-800 text-[11px] truncate block">
                    {venueOrTool}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Skills Breakdown Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
            {/* Can Teach */}
            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100">
              <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                <span>Skills Offered (Can Teach):</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {student.teachSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-xl bg-white text-indigo-700 text-xs font-bold shadow-2xs border border-indigo-100"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Wants to Learn */}
            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-100">
              <h4 className="text-xs font-bold text-purple-900 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                <span>Skills Wanted (Wants to Learn):</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {student.learnSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-xl bg-white text-purple-700 text-xs font-bold shadow-2xs border border-purple-100"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Previous Exchanges */}
          {student.previousExchanges && student.previousExchanges.length > 0 && (
            <div className="mb-6">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                Previous Peer Exchanges
              </h3>
              <div className="space-y-2">
                {student.previousExchanges.map((exchange, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{exchange}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews List */}
          <div className="mb-8">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Peer Reviews & Testimonials ({student.reviews.length})
            </h3>
            {student.reviews.length === 0 ? (
              <p className="text-xs text-slate-400 italic bg-slate-50 p-3 rounded-xl">
                No written reviews yet. Be the first to exchange skills and leave feedback!
              </p>
            ) : (
              <div className="space-y-3">
                {student.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <img
                          src={rev.reviewerAvatar}
                          alt={rev.reviewerName}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                        <span className="font-bold text-slate-900">{rev.reviewerName}</span>
                      </div>
                      <div className="flex items-center gap-1 text-amber-500 font-bold">
                        <Star className="w-3 h-3 fill-amber-400" />
                        <span>{rev.rating}</span>
                        <span className="text-slate-400 font-normal ml-1">• {rev.date}</span>
                      </div>
                    </div>
                    <p className="text-slate-600 pl-8 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Primary Action Button */}
          {(() => {
            const isSelf = Boolean(
              currentUser && (
                student.id === currentUser.id ||
                (student.rollNumber && currentUser.rollNumber && student.rollNumber === currentUser.rollNumber) ||
                student.name.toLowerCase() === currentUser.name.toLowerCase()
              )
            );

            if (isSelf) {
              return (
                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                  <div className="flex-1 py-3 px-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold text-center">
                    🎓 This is your current active student profile
                  </div>
                  <button
                    onClick={onClose}
                    className="px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              );
            }

            return (
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-4 border-t border-slate-100">
                {onChatWithStudent && (
                  <button
                    onClick={() => {
                      onClose();
                      onChatWithStudent(student);
                    }}
                    className="py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-emerald-200"
                    title="Open WhatsApp-style student chat"
                  >
                    <span>💬</span>
                    <span>Chat</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    onClose();
                    onRequestExchange(student);
                  }}
                  className="flex-1 py-3 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Request</span>
                </button>

                <button
                  onClick={onClose}
                  className="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
