import React, { useState } from 'react';
import { Student, UserProfile } from '../types';
import { X, Send, BookOpen, Target, Sparkles, GraduationCap } from 'lucide-react';

interface SwapModalProps {
  targetStudent: Student;
  currentUser: UserProfile;
  onClose: () => void;
  onSubmitSwap: (data: {
    targetStudent: Student;
    teachSkillOffered: string;
    learnSkillWanted: string;
    message: string;
  }) => void;
}

export const SwapModal: React.FC<SwapModalProps> = ({
  targetStudent,
  currentUser,
  onClose,
  onSubmitSwap,
}) => {
  const defaultLearn = targetStudent.teachSkills[0] || 'Web Development';
  const defaultTeach = currentUser.teachSkills[0] || 'General Studies';

  const [learnSkillWanted, setLearnSkillWanted] = useState(defaultLearn);
  const [teachSkillOffered, setTeachSkillOffered] = useState(defaultTeach);
  const [message, setMessage] = useState(
    `Hey ${targetStudent.name}! I'd love to learn ${defaultLearn} from you. In return, I can help you with ${defaultTeach}. When are you free this week?`
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitSwap({
      targetStudent,
      teachSkillOffered,
      learnSkillWanted,
      message,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative animate-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3.5 mb-6">
          <img
            src={targetStudent.avatar}
            alt={targetStudent.name}
            className="w-13 h-13 rounded-xl object-cover border border-slate-200 shadow-2xs"
            referrerPolicy="no-referrer"
          />
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-0.5">
              Propose Skill Swap
            </div>
            <h3 className="text-lg font-extrabold text-slate-900">
              {targetStudent.name}
            </h3>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-500" />
              <span>{targetStudent.college}</span>
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* What to learn */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Target className="w-3.5 h-3.5 text-indigo-600" />
              What do you want to learn from {targetStudent.name}?
            </label>
            <select
              value={learnSkillWanted}
              onChange={(e) => {
                setLearnSkillWanted(e.target.value);
                setMessage(
                  `Hey ${targetStudent.name}! I'd love to learn ${e.target.value} from you. In return, I can help you with ${teachSkillOffered}. When are you free this week?`
                );
              }}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              {targetStudent.teachSkills.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
          </div>

          {/* What you teach */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
              What skill will you teach them in return?
            </label>
            <select
              value={teachSkillOffered}
              onChange={(e) => {
                setTeachSkillOffered(e.target.value);
                setMessage(
                  `Hey ${targetStudent.name}! I'd love to learn ${learnSkillWanted} from you. In return, I can help you with ${e.target.value}. When are you free this week?`
                );
              }}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              {currentUser.teachSkills.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
          </div>

          {/* Message Note */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Personal Note / Availability
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none"
            />
          </div>

          {/* Trust Banner */}
          <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100 text-[11px] text-indigo-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>
              Exchanges are 100% peer-based. Both participants earn 25 Skill Points upon completing a session!
            </span>
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-200 transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Swap Proposal</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
