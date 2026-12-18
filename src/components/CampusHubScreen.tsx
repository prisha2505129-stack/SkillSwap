import React, { useState } from 'react';
import {
  MapPin,
  Wifi,
  Volume2,
  Users,
  CheckCircle2,
  ArrowRight,
  Clock,
  Sparkles,
  Coffee,
  BookOpen,
  Laptop,
  Compass,
  Calendar,
  Zap,
} from 'lucide-react';
import { StudySpot, Student, UserProfile } from '../types';
import { INITIAL_STUDY_SPOTS } from '../data/campusSpots';
import { playSound } from '../utils/audioEffects';

interface CampusHubScreenProps {
  currentUser: UserProfile;
  students: Student[];
  onOpenStudentProfile: (student: Student) => void;
  onRequestExchange: (student: Student, suggestedVenue?: string) => void;
  onShowToast: (msg: string) => void;
  onOpenPassModal: () => void;
}

export const CampusHubScreen: React.FC<CampusHubScreenProps> = ({
  currentUser,
  students,
  onOpenStudentProfile,
  onRequestExchange,
  onShowToast,
  onOpenPassModal,
}) => {
  const [spots, setSpots] = useState<StudySpot[]>(INITIAL_STUDY_SPOTS);
  const [checkedInSpotId, setCheckedInSpotId] = useState<string | null>(() => {
    try {
      return localStorage.getItem('skillswap_checked_in_spot') || null;
    } catch {
      return null;
    }
  });
  const [selectedFilter, setSelectedFilter] = useState<'All' | 'Quiet' | 'Moderate' | 'Lively'>('All');

  const handleToggleCheckIn = (spot: StudySpot) => {
    playSound('ping');
    if (checkedInSpotId === spot.id) {
      setCheckedInSpotId(null);
      localStorage.removeItem('skillswap_checked_in_spot');
      setSpots((prev) =>
        prev.map((s) =>
          s.id === spot.id
            ? {
                ...s,
                activeLearnersCount: Math.max(0, s.activeLearnersCount - 1),
                checkedInPeers: s.checkedInPeers.filter((p) => p.id !== currentUser.id),
              }
            : s
        )
      );
      onShowToast(`Checked out of ${spot.name}`);
    } else {
      setCheckedInSpotId(spot.id);
      localStorage.setItem('skillswap_checked_in_spot', spot.id);
      setSpots((prev) =>
        prev.map((s) => {
          if (s.id === spot.id) {
            return {
              ...s,
              activeLearnersCount: s.activeLearnersCount + 1,
              checkedInPeers: [
                {
                  id: currentUser.id,
                  name: currentUser.name,
                  avatar: currentUser.avatar,
                  skill: currentUser.teachSkills?.[0] || 'Peer Learner',
                },
                ...s.checkedInPeers.filter((p) => p.id !== currentUser.id),
              ],
            };
          }
          if (s.id === checkedInSpotId) {
            return {
              ...s,
              activeLearnersCount: Math.max(0, s.activeLearnersCount - 1),
              checkedInPeers: s.checkedInPeers.filter((p) => p.id !== currentUser.id),
            };
          }
          return s;
        })
      );
      onShowToast(`Checked in to ${spot.name}! Nearby peers can see you're active.`);
    }
  };

  const filteredSpots = spots.filter((spot) => {
    if (selectedFilter === 'All') return true;
    return spot.noiseLevel === selectedFilter;
  });

  return (
    <div className="max-w-4xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-6">
      {/* Top Mobile Campus Header */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-5 sm:p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[11px] font-bold text-indigo-300 border border-white/10">
              <Compass className="w-3.5 h-3.5" />
              SREC Campus Learning Hub
            </span>
            <button
              onClick={onOpenPassModal}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border border-white/20 shadow-xs"
            >
              <span>🎟️ My Campus Pass</span>
            </button>
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Study Spots & In-Person Meetups
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
            Find where fellow students are learning right now on campus. Check in, meet for hands-on pair programming, or book quiet discussion rooms.
          </p>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-2.5 pt-2">
            <div className="bg-white/10 rounded-2xl p-2.5 text-center backdrop-blur-sm border border-white/10">
              <p className="text-lg font-black text-emerald-300">
                {1 + students.filter((s) => s.status === 'online' || s.status === 'available').length}
              </p>
              <p className="text-[10px] text-slate-300 font-medium">Registered Active</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-2.5 text-center backdrop-blur-sm border border-white/10">
              <p className="text-lg font-black text-amber-300">{spots.length}</p>
              <p className="text-[10px] text-slate-300 font-medium">Exchange Zones</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-2.5 text-center backdrop-blur-sm border border-white/10">
              <p className="text-lg font-black text-sky-300">5G</p>
              <p className="text-[10px] text-slate-300 font-medium">High Speed WiFi</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
        <div className="flex items-center gap-1.5">
          {(['All', 'Quiet', 'Moderate', 'Lively'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => {
                playSound('click');
                setSelectedFilter(filter);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedFilter === filter
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {filter === 'All' ? 'All Hubs' : `${filter} Zone`}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-slate-400 font-medium shrink-0">
          {filteredSpots.length} locations
        </span>
      </div>

      {/* Study Spots Cards */}
      <div className="space-y-4">
        {filteredSpots.map((spot) => {
          const isCheckedIn = checkedInSpotId === spot.id;

          return (
            <div
              key={spot.id}
              className={`bg-white rounded-3xl border transition-all overflow-hidden shadow-xs hover:shadow-md ${
                isCheckedIn
                  ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                  : 'border-slate-200/90'
              }`}
            >
              <div className="p-4 sm:p-5 space-y-3.5">
                {/* Spot Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {spot.building}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          spot.noiseLevel === 'Quiet'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : spot.noiseLevel === 'Moderate'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-orange-50 text-orange-700 border border-orange-200'
                        }`}
                      >
                        {spot.noiseLevel} Atmosphere
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                      {spot.name}
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{spot.floor}</span>
                    </p>
                  </div>

                  <button
                    onClick={() => handleToggleCheckIn(spot)}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs ${
                      isCheckedIn
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700'
                    }`}
                  >
                    {isCheckedIn ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-white" />
                        <span>Checked In</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4 text-indigo-600" />
                        <span>Check In</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Spot Amenities & Speed */}
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-600 font-medium">
                  <div className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-100">
                    <Wifi className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{spot.wifiSpeed}</span>
                  </div>
                  <div className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-100">
                    <Users className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{spot.activeLearnersCount} Students studying</span>
                  </div>
                </div>

                {/* Popular Topics Tags */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Great For:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {spot.featuredFor.map((topic, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Checked-In Peers */}
                {spot.checkedInPeers.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <p className="text-[11px] font-bold text-slate-500">
                      Students Here Right Now:
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {spot.checkedInPeers.map((peer) => {
                        const fullStudent = students.find((s) => s.id === peer.id);

                        return (
                          <button
                            key={peer.id}
                            onClick={() => {
                              if (fullStudent) {
                                playSound('click');
                                onOpenStudentProfile(fullStudent);
                              }
                            }}
                            className="inline-flex items-center gap-2 p-1.5 pr-3 rounded-full bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 transition-all text-left cursor-pointer group"
                          >
                            <img
                              src={peer.avatar}
                              alt={peer.name}
                              className="w-6 h-6 rounded-full object-cover"
                            />
                            <div className="text-[11px]">
                              <p className="font-bold text-slate-800 group-hover:text-indigo-600 leading-tight">
                                {peer.name}
                              </p>
                              <p className="text-[10px] text-slate-400 leading-tight">
                                {peer.skill}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
