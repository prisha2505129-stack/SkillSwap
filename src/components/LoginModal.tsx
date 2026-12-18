import React, { useState } from 'react';
import { UserProfile, Student } from '../types';
import { X, Check, GraduationCap, Sparkles, User, ShieldCheck } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  currentUser: UserProfile;
  availableStudents: Student[];
  onClose: () => void;
  onSwitchUser: (newUser: UserProfile) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  currentUser,
  availableStudents,
  onClose,
  onSwitchUser,
}) => {
  const [activeTab, setActiveTab] = useState<'quick' | 'email'>('quick');
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [collegeInput, setCollegeInput] = useState('');

  if (!isOpen) return null;

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;

    onSwitchUser({
      id: 'custom_' + Date.now(),
      name: nameInput.trim(),
      college: collegeInput.trim() || 'University Member',
      teachSkills: ['Python', 'Problem Solving'],
      learnSkills: ['React', 'Design'],
      skillLevel: 'Intermediate',
      points: 100,
      skillsLearned: 3,
      studentsHelped: 4,
      rating: 5.0,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    });
    onClose();
  };

  const handleSelectStudentPersona = (student: Student) => {
    onSwitchUser({
      id: student.id,
      name: student.name,
      college: student.college,
      teachSkills: student.teachSkills,
      learnSkills: student.learnSkills,
      skillLevel: student.skillLevel,
      points: 120 + student.sessionsHelped * 10,
      skillsLearned: Math.max(3, student.teachSkills.length + 1),
      studentsHelped: student.sessionsHelped,
      rating: student.rating,
      avatar: student.avatar,
      bio: student.bio,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative animate-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors"
          aria-label="Close login dialog"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Title */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center text-2xl mb-2.5">
            🎓
          </div>
          <h3 className="text-xl font-extrabold text-slate-900">
            Student Login & Switcher
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Access your SkillSwap account or test different student perspectives.
          </p>
        </div>

        {/* Tab switch */}
        <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold mb-5">
          <button
            onClick={() => setActiveTab('quick')}
            className={`py-2 rounded-lg transition-all ${
              activeTab === 'quick' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Demo Student Personas
          </button>
          <button
            onClick={() => setActiveTab('email')}
            className={`py-2 rounded-lg transition-all ${
              activeTab === 'email' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Custom Student (.edu)
          </button>
        </div>

        {activeTab === 'quick' ? (
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Select an Active Student Profile:
            </div>
            {availableStudents.slice(0, 4).map((student) => {
              const isCurrent = currentUser.name === student.name;
              return (
                <button
                  key={student.id}
                  onClick={() => handleSelectStudentPersona(student)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                    isCurrent
                      ? 'border-indigo-500 bg-indigo-50/50'
                      : 'border-slate-200 hover:border-indigo-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={student.avatar}
                      alt={student.name}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <span>{student.name}</span>
                        {isCurrent && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-600 text-white">
                            Current
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        {student.college}
                      </div>
                    </div>
                  </div>
                  {isCurrent && <Check className="w-4 h-4 text-indigo-600" />}
                </button>
              );
            })}
          </div>
        ) : (
          <form onSubmit={handleCustomLogin} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Your Full Name
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. Jordan Lee"
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                University / College
              </label>
              <input
                type="text"
                value={collegeInput}
                onChange={(e) => setCollegeInput(e.target.value)}
                placeholder="e.g. Harvard University"
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Student Email (.edu)
              </label>
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="jordan@college.edu"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
            <button
              type="submit"
              className="w-full mt-2 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-200 transition-colors"
            >
              Sign In as Student
            </button>
          </form>
        )}

        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-center gap-1.5 text-slate-400 text-xs font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
          <span>Peer privacy protected • .edu verified network</span>
        </div>
      </div>
    </div>
  );
};
