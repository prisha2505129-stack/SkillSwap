import React, { useState } from 'react';
import {
  X,
  Send,
  Sparkles,
  MessageSquare,
  Clock,
  Video,
  MapPin,
  Code,
  Rocket,
  Zap,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  Laptop,
  Check,
  Calendar,
  Layers,
  Link,
  Target,
} from 'lucide-react';
import {
  Student,
  UserProfile,
  LearningMethod,
  SkillRequest,
  LearningStyleModality,
  LearningFormatDetails,
} from '../types';
import { playSound } from '../utils/audioEffects';
import {
  LEARNING_FORMATS,
  CAMPUS_VENUES,
  ONLINE_TOOLS,
  SESSION_DURATIONS,
  LEARNING_STYLES,
} from '../data/learningFormats';

interface ExchangeRequestModalProps {
  student: Student | null;
  currentUser: UserProfile;
  onClose: () => void;
  onSubmitRequest: (request: Omit<SkillRequest, 'id' | 'date'>) => Promise<void> | void;
  onViewSentRequests?: () => void;
}

export const ExchangeRequestModal: React.FC<ExchangeRequestModalProps> = ({
  student,
  currentUser,
  onClose,
  onSubmitRequest,
  onViewSentRequests,
}) => {
  if (!student) return null;

  const [isSubmitted, setIsSubmitted] = useState(false);

  // Selected skill to learn from student
  const [selectedTeachSkill, setSelectedTeachSkill] = useState(
    student.teachSkills[0] || 'General Peer Mentoring'
  );

  // Selected skill user will offer in return
  const userTeachSkills = (currentUser?.detailedSkills || [])
    .filter((s) => s.type === 'teach')
    .map((s) => s.name);
  const [selectedOfferSkill, setSelectedOfferSkill] = useState(
    userTeachSkills[0] || 'Peer Mentoring'
  );

  const [proposal, setProposal] = useState(
    `Trade sessions on ${student.teachSkills[0] || 'your skill'} for peer tutoring in ${
      userTeachSkills[0] || 'Peer Mentoring'
    }`
  );
  const [message, setMessage] = useState(
    `Hi ${student.name.split(' ')[0]}! I would love to connect and exchange skills with you. I can help you with ${
      userTeachSkills[0] || 'Peer Mentoring'
    }, and would love your guidance with ${student.teachSkills[0] || 'your expertise'}!`
  );

  // Rich Learning Format states
  const [method, setMethod] = useState<LearningMethod>(
    (student.preferredFormats && student.preferredFormats[0]) || 'Online'
  );
  const [sessionDuration, setSessionDuration] = useState('45-60 mins (Standard)');
  const [sessionPace] = useState('One-off Targeted Session');
  const [learningStyle, setLearningStyle] = useState<LearningStyleModality>(
    'Hands-on Practice & Live Coding'
  );
  const [platformOrVenue, setPlatformOrVenue] = useState(
    method === 'In person' ? CAMPUS_VENUES[0] : ONLINE_TOOLS[0]
  );
  const [targetOutcome, setTargetOutcome] = useState('Build complete working prototype / mini-project');
  const [meetingUrlOrLocation, setMeetingUrlOrLocation] = useState('');
  const [preferredTime, setPreferredTime] = useState('Flexible weekday evenings after 5:00 PM');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Sync default venue/tool when method changes
  const handleSelectMethod = (newMethod: LearningMethod) => {
    setMethod(newMethod);
    if (newMethod === 'In person') {
      setPlatformOrVenue(CAMPUS_VENUES[0]);
    } else if (newMethod === 'Pair Programming') {
      setPlatformOrVenue('VS Code Live Share');
    } else if (newMethod === 'Async Chat') {
      setPlatformOrVenue('SkillSwap In-App Chat');
    } else if (newMethod === 'Project Sprint') {
      setPlatformOrVenue('GitHub Pull Requests');
      setSessionDuration('90+ mins (Deep Dive)');
    } else if (newMethod === 'Quick Doubts') {
      setPlatformOrVenue('Fast Google Meet');
      setSessionDuration('15 mins (Rapid)');
    } else {
      setPlatformOrVenue('Google Meet');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    const formatDetails: LearningFormatDetails = {
      method,
      platformOrVenue,
      sessionDuration,
      paceFrequency: sessionPace,
      modalityStyle: learningStyle,
      targetOutcome: targetOutcome.trim().slice(0, 200),
      meetingUrlOrLocation: (meetingUrlOrLocation.trim() || platformOrVenue).slice(0, 200),
    };

    try {
      await onSubmitRequest({
        fromStudentId: currentUser.id,
        fromStudentName: currentUser.name,
        fromStudentAvatar: currentUser.avatar,
        fromStudentCollege: currentUser.college,
        fromStudentRollNumber: currentUser.rollNumber,
        toStudentId: student.id,
        toStudentName: student.name,
        toStudentAvatar: student.avatar,
        toStudentCollege: student.college,
        toStudentRollNumber: student.rollNumber,
        teachSkillOffered: selectedOfferSkill,
        learnSkillWanted: selectedTeachSkill,
        proposal: proposal.trim().slice(0, 200),
        message: message.trim().slice(0, 1000),
        preferredMethod: method,
        preferredTime: preferredTime.trim().slice(0, 160),
        preferredFormatDetails: formatDetails,
        status: 'pending',
        isIncoming: false,
      });
      setIsSubmitted(true);
      playSound('ping');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not send request. Please verify your internet connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFormatIcon = (iconName: string) => {
    switch (iconName) {
      case 'video':
        return <Video className="w-4 h-4" />;
      case 'map-pin':
        return <MapPin className="w-4 h-4" />;
      case 'code':
        return <Code className="w-4 h-4" />;
      case 'message-square':
        return <MessageSquare className="w-4 h-4" />;
      case 'rocket':
        return <Rocket className="w-4 h-4" />;
      case 'zap':
        return <Zap className="w-4 h-4" />;
      default:
        return <Video className="w-4 h-4" />;
    }
  };

  if (isSubmitted) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150">
        <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-6 animate-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="p-6 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-100">
                  Proposal Delivered
                </span>
                <h3 className="text-lg font-bold text-white">
                  Exchange Request Sent to {student.name.split(' ')[0]}!
                </h3>
              </div>
            </div>
            <button
              onClick={() => {
                setIsSubmitted(false);
                onClose();
              }}
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-6 sm:p-7 space-y-5">
            {/* Recipient Card */}
            <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <img
                src={student.avatar}
                alt={student.name}
                className="w-13 h-13 rounded-2xl object-cover ring-2 ring-emerald-500/30"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-slate-900 text-base">{student.name}</h4>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    Awaiting Response
                  </span>
                </div>
                <p className="text-xs text-slate-500 truncate">{student.college}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Roll: {student.rollNumber || 'SREC Student'} • {student.year}
                </p>
              </div>
            </div>

            {/* Exchange Details Box */}
            <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-slate-500 uppercase text-[10px] tracking-wider shrink-0 mt-0.5">
                  You Learn:
                </span>
                <span className="font-bold text-indigo-700 text-right">
                  {selectedTeachSkill}
                </span>
              </div>
              <div className="border-t border-indigo-100/80 pt-2 flex items-start justify-between gap-2">
                <span className="font-bold text-slate-500 uppercase text-[10px] tracking-wider shrink-0 mt-0.5">
                  You Teach in Return:
                </span>
                <span className="font-bold text-slate-800 text-right">
                  {selectedOfferSkill}
                </span>
              </div>
              <div className="border-t border-indigo-100/80 pt-2 flex items-start justify-between gap-2">
                <span className="font-bold text-slate-500 uppercase text-[10px] tracking-wider shrink-0 mt-0.5">
                  Format & Schedule:
                </span>
                <span className="font-medium text-slate-700 text-right">
                  {method} ({preferredTime}) · {platformOrVenue}
                </span>
              </div>
            </div>

            {/* Attached Message Note */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs">
              <p className="font-bold text-slate-500 text-[10px] uppercase tracking-wider mb-1">
                Your Note to {student.name.split(' ')[0]}:
              </p>
              <p className="text-slate-700 italic">"{message}"</p>
            </div>

            <p className="text-xs text-slate-500 text-center">
              Your request is live. You can track this proposal anytime in <strong>Sent Requests</strong>.
            </p>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsSubmitted(false);
                  onClose();
                }}
                className="flex-1 py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer text-center"
              >
                Done
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsSubmitted(false);
                  onClose();
                  if (onViewSentRequests) {
                    onViewSentRequests();
                  }
                }}
                className="flex-1 py-3 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-200 hover:shadow-indigo-300 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>View in Sent Requests</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-6">
        {/* Modal Header */}
        <div className="p-6 theme-hero-banner bg-indigo-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={student.avatar}
              alt={student.name}
              className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white/30"
            />
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-200">
                Skill Exchange Proposal
              </span>
              <h3 className="text-lg font-bold text-white">
                Propose Swap with {student.name}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6 text-xs sm:text-sm max-h-[80vh] overflow-y-auto">
          {/* Skill Pair Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100">
            <div>
              <label className="block text-xs font-bold text-indigo-950 mb-1.5">
                Skill you want from {student.name.split(' ')[0]}:
              </label>
              <select
                value={selectedTeachSkill}
                onChange={(e) => {
                  setSelectedTeachSkill(e.target.value);
                  setProposal(`Trade ${e.target.value} for ${selectedOfferSkill}`);
                }}
                className="w-full p-2.5 bg-white border border-indigo-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
              >
                {student.teachSkills.length > 0 ? (
                  student.teachSkills.map((sk) => (
                    <option key={sk} value={sk}>
                      {sk}
                    </option>
                  ))
                ) : (
                  <option value="General Peer Mentoring">General Peer Mentoring</option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-indigo-950 mb-1.5">
                Skill you teach in return:
              </label>
              <select
                value={selectedOfferSkill}
                onChange={(e) => {
                  setSelectedOfferSkill(e.target.value);
                  setProposal(`Trade ${selectedTeachSkill} for ${e.target.value}`);
                }}
                className="w-full p-2.5 bg-white border border-indigo-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
              >
                {userTeachSkills.map((sk) => (
                  <option key={sk} value={sk}>
                    {sk}
                  </option>
                ))}
                <option value="Peer Mentoring">Custom Topic / Peer Mentoring</option>
              </select>
            </div>
          </div>

          {/* Proposal Summary */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Exchange Summary Title:
            </label>
            <input
              type="text"
              value={proposal}
              onChange={(e) => setProposal(e.target.value)}
              maxLength={200}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              required
            />
          </div>

          {/* Personal Message */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Personal Message to {student.name.split(' ')[0]}:
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={1000}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none font-normal"
              required
            />
          </div>

          {/* PREFERRED LEARNING FORMAT FEATURES SECTION */}
          <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-slate-200/60">
              <div className="flex items-center gap-2">
                <Laptop className="w-4 h-4 text-indigo-600" />
                <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">
                  Preferred Learning Format
                </h4>
              </div>
              <span className="text-[11px] text-slate-500 font-medium">
                Choose how you & {student.name.split(' ')[0]} will collaborate
              </span>
            </div>

            {/* 6 Format Options Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {LEARNING_FORMATS.map((fmt) => {
                const isSelected = method === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => handleSelectMethod(fmt.id)}
                    className={`p-3 rounded-2xl border text-left transition-all relative cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-white border-indigo-600 shadow-sm ring-2 ring-indigo-500/20'
                        : 'bg-white/70 border-slate-200 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <div
                          className={`w-7 h-7 rounded-xl flex items-center justify-center ${
                            isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {getFormatIcon(fmt.iconName)}
                        </div>
                        {isSelected && (
                          <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <div className="font-bold text-xs text-slate-900 leading-tight">
                        {fmt.shortLabel}
                      </div>
                      <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5 leading-snug">
                        {fmt.tagline}
                      </p>
                    </div>

                    <span className="mt-2 inline-block text-[9px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded self-start">
                      {fmt.recommendedDuration}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Format-Specific Detail Configuration Box */}
            <div className="p-3.5 rounded-xl bg-white border border-indigo-100 space-y-3">
              {/* Dynamic Venue or Tool Selector */}
              {method === 'In person' ? (
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Campus Meeting Venue:</span>
                  </label>
                  <select
                    value={platformOrVenue}
                    onChange={(e) => setPlatformOrVenue(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
                  >
                    {CAMPUS_VENUES.map((venue) => (
                      <option key={venue} value={venue}>
                        {venue}
                      </option>
                    ))}
                    <option value="Other Campus Building / Custom Spot">Other Campus Spot</option>
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Link className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Collab Platform / Tool:</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={platformOrVenue}
                      onChange={(e) => setPlatformOrVenue(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
                    >
                      {ONLINE_TOOLS.map((tool) => (
                        <option key={tool} value={tool}>
                          {tool}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={meetingUrlOrLocation}
                      onChange={(e) => setMeetingUrlOrLocation(e.target.value)}
                      placeholder="Optional meeting link or repo URL"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    />
                  </div>
                </div>
              )}

              {/* Session Duration & Learning Style Pills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="block text-[11px] font-bold text-slate-700 mb-1.5">
                    Target Session Duration:
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SESSION_DURATIONS.map((dur) => (
                      <button
                        key={dur.id}
                        type="button"
                        onClick={() => setSessionDuration(dur.id)}
                        className={`px-2 py-1.5 rounded-lg text-[11px] font-medium border text-center transition-all cursor-pointer ${
                          sessionDuration === dur.id
                            ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-bold'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {dur.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] font-bold text-slate-700 mb-1.5">
                    Learning Modality:
                  </span>
                  <select
                    value={learningStyle}
                    onChange={(e) => setLearningStyle(e.target.value as LearningStyleModality)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
                  >
                    {LEARNING_STYLES.map((style) => (
                      <option key={style.id} value={style.id}>
                        {style.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {LEARNING_STYLES.find((s) => s.id === learningStyle)?.desc}
                  </p>
                </div>
              </div>

              {/* Target Milestone / Output */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-purple-600" />
                  <span>Target Outcome for this Session:</span>
                </label>
                <input
                  type="text"
                  value={targetOutcome}
                  onChange={(e) => setTargetOutcome(e.target.value)}
                  maxLength={200}
                  placeholder="e.g. Build working API endpoint, solve 3 recursion problems, clarify lab viva questions..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
            </div>
          </div>

          {/* Preferred Time & Availability */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Preferred Time & Availability:
            </label>
            <div className="relative">
              <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                maxLength={160}
                placeholder="e.g. Weekday evenings, Saturday mornings..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
          </div>

          {submitError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {submitError}
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-200 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Sending Proposal...</span>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Exchange Proposal</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

