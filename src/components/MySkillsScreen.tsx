import React, { useState } from 'react';
import {
  BookOpen,
  Sparkles,
  Plus,
  Trash2,
  Edit2,
  Clock,
  Save,
  CheckCircle2,
  X,
  Layers,
  GraduationCap,
} from 'lucide-react';
import { UserProfile, DetailedSkill, SkillCategory, SkillLevel } from '../types';

interface MySkillsScreenProps {
  currentUser: UserProfile;
  onUpdateUser: (updated: UserProfile) => void;
  isIPhoneMode?: boolean;
}

export const MySkillsScreen: React.FC<MySkillsScreenProps> = ({
  currentUser,
  onUpdateUser,
  isIPhoneMode = false,
}) => {
  const [skills, setSkills] = useState<DetailedSkill[]>(
    currentUser?.detailedSkills || []
  );
  const [availability, setAvailability] = useState(
    currentUser?.availability || 'Flexible'
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);

  // Modal Form State
  const [modalType, setModalType] = useState<'teach' | 'learn'>('teach');
  const [modalName, setModalName] = useState('');
  const [modalCategory, setModalCategory] = useState<SkillCategory>('Programming');
  const [modalLevel, setModalLevel] = useState<SkillLevel>('Intermediate');
  const [modalDesc, setModalDesc] = useState('');
  const [showSavedToast, setShowSavedToast] = useState(false);

  const categories: SkillCategory[] = [
    'Programming',
    'Design',
    'Communication',
    'Languages',
    'Music',
    'Photography',
    'Sports',
    'Academics',
    'Other Skills',
  ];

  const teachSkills = (skills || []).filter((s) => s.type === 'teach');
  const learnSkills = (skills || []).filter((s) => s.type === 'learn');

  const handleOpenAddModal = (type: 'teach' | 'learn') => {
    setEditingSkillId(null);
    setModalType(type);
    setModalName('');
    setModalCategory('Programming');
    setModalLevel('Intermediate');
    setModalDesc('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (skill: DetailedSkill) => {
    setEditingSkillId(skill.id);
    setModalType(skill.type);
    setModalName(skill.name);
    setModalCategory(skill.category);
    setModalLevel(skill.level);
    setModalDesc(skill.description);
    setIsModalOpen(true);
  };

  const handleDeleteSkill = (id: string) => {
    const updated = skills.filter((s) => s.id !== id);
    setSkills(updated);
  };

  const handleModalSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalName.trim()) return;

    if (editingSkillId) {
      // Edit existing
      const updated = skills.map((s) =>
        s.id === editingSkillId
          ? {
              ...s,
              name: modalName.trim(),
              type: modalType,
              category: modalCategory,
              level: modalLevel,
              description: modalDesc.trim(),
            }
          : s
      );
      setSkills(updated);
    } else {
      // Add new
      const newSkill: DetailedSkill = {
        id: `skill_${Date.now()}`,
        name: modalName.trim(),
        type: modalType,
        category: modalCategory,
        level: modalLevel,
        description: modalDesc.trim() || `Excited to ${modalType === 'teach' ? 'share' : 'learn'} this topic.`,
        hoursSpent: 0,
        progressPercent: modalType === 'learn' ? 10 : undefined,
      };
      setSkills([...skills, newSkill]);
    }

    setIsModalOpen(false);
  };

  const handleSaveAll = () => {
    const updatedUser: UserProfile = {
      ...currentUser,
      detailedSkills: skills,
      availability: availability.trim(),
    };
    onUpdateUser(updatedUser);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 2500);
  };

  return (
    <div className={`${isIPhoneMode ? 'px-3.5 sm:px-4 py-4 space-y-5' : 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8'} pb-24 lg:pb-12`}>
      {/* Header with Save Button */}
      <div className={`flex ${isIPhoneMode ? 'flex-col' : 'flex-col sm:flex-row sm:items-center'} justify-between gap-3 sm:gap-4`}>
        <div>
          <h1 className={`${isIPhoneMode ? 'text-2xl' : 'text-2xl sm:text-3xl'} font-extrabold text-slate-900 tracking-tight`}>
            My Skills & Availability
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage skills you can teach to peers and what skills you are eager to learn in return.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {showSavedToast && (
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4" />
              Changes saved!
            </span>
          )}
          <button
            onClick={handleSaveAll}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-200 transition-all flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>

      {/* Availability Setting Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/80 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-2">
          <Clock className="w-4 h-4 text-indigo-600" />
          <span>My Exchange Availability</span>
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Tell peers when you are free for study sessions or 1:1 online calls.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            placeholder="e.g. Weekday evenings after 5:00 PM & Saturday mornings..."
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
          <div className="flex gap-2 flex-wrap">
            {['Weekday Evenings', 'Weekends Only', 'Flexible'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAvailability(preset)}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Two-Column Grid: Skills I Can Teach VS Skills I Want to Learn */}
      <div className={`grid ${isIPhoneMode ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'} gap-6 sm:gap-8`}>
        {/* Column 1: Skills I Can Teach */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Skills I Can Teach</h2>
                  <p className="text-xs text-slate-400">Offer your knowledge to others</p>
                </div>
              </div>

              <button
                onClick={() => handleOpenAddModal('teach')}
                className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Skill</span>
              </button>
            </div>

            {teachSkills.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                You haven’t listed any teaching skills yet. Add a skill you are confident sharing!
              </div>
            ) : (
              <div className="space-y-3">
                {teachSkills.map((sk) => (
                  <div
                    key={sk.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 hover:border-indigo-200 transition-all flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900 text-sm">{sk.name}</h3>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                            {sk.level}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 font-medium">{sk.category}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEditModal(sk)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-white transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteSkill(sk.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-white transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed font-normal">
                      {sk.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Column 2: Skills I Want to Learn */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Skills I Want to Learn</h2>
                  <p className="text-xs text-slate-400">Goals you wish to master this term</p>
                </div>
              </div>

              <button
                onClick={() => handleOpenAddModal('learn')}
                className="px-3.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Goal</span>
              </button>
            </div>

            {learnSkills.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                You haven’t listed any learning goals yet. Add topics you would love to learn!
              </div>
            ) : (
              <div className="space-y-3">
                {learnSkills.map((sk) => (
                  <div
                    key={sk.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 hover:border-purple-200 transition-all flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900 text-sm">{sk.name}</h3>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-100 text-purple-800">
                            Current: {sk.level}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 font-medium">{sk.category}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEditModal(sk)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-white transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteSkill(sk.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-white transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed font-normal">
                      {sk.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Skill Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <h3 className="text-lg font-bold text-slate-900">
                {editingSkillId ? 'Edit Skill Entry' : `Add Skill to ${modalType === 'teach' ? 'Teach' : 'Learn'}`}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleModalSave} className="space-y-4 text-xs sm:text-sm">
              {/* Type Switcher */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Skill Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setModalType('teach')}
                    className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                      modalType === 'teach'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    I Can Teach This
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalType('learn')}
                    className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                      modalType === 'learn'
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    I Want to Learn This
                  </button>
                </div>
              </div>

              {/* Skill Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Skill Name</label>
                <input
                  type="text"
                  value={modalName}
                  onChange={(e) => setModalName(e.target.value)}
                  placeholder="e.g. React, UI/UX, Python, Spanish, Guitar..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30 font-medium"
                  required
                />
              </div>

              {/* Category & Level */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Category</label>
                  <select
                    value={modalCategory}
                    onChange={(e) => setModalCategory(e.target.value as SkillCategory)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Experience Level</label>
                  <select
                    value={modalLevel}
                    onChange={(e) => setModalLevel(e.target.value as SkillLevel)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Short Description / Subtopics</label>
                <textarea
                  rows={3}
                  value={modalDesc}
                  onChange={(e) => setModalDesc(e.target.value)}
                  placeholder="Mention what specific frameworks, exercises, or concepts you want to cover..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none font-normal"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  {editingSkillId ? 'Update Skill' : 'Add to My List'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
