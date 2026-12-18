/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  AppView,
  UserProfile,
  Student,
  SkillRequest,
  ExchangeSession,
  Achievement,
  LeaderboardPeer,
  SkillCategory,
} from './types';
import { auth, signOutUser, resolveGoogleRedirect } from './firebase';
import {
  fetchUserProfile,
  saveUserProfileToFirestore,
  updateUserProgressStatsInFirestore,
  subscribePublicPeers,
  subscribeSkillRequests,
  sendSkillRequestToFirestore,
  acceptSkillRequestInFirestore,
  declineSkillRequestInFirestore,
  withdrawSkillRequestInFirestore,
  subscribeSessions,
  updateSessionInFirestore,
  completeSessionInFirestore,
  cancelSessionInFirestore,
  subscribeChats,
  RealChatThread,
} from './services/firestoreService';

// Screen Components
import { SplashScreen } from './components/SplashScreen';
import { AuthScreen } from './components/AuthScreen';
import { HeaderNav } from './components/HeaderNav';
import { BottomNav } from './components/BottomNav';
import { HomeScreen } from './components/HomeScreen';
import { DiscoverScreen } from './components/DiscoverScreen';
import { QuickMatchScreen } from './components/QuickMatchScreen';
import { CampusHubScreen } from './components/CampusHubScreen';
import { StudentProfileModal } from './components/StudentProfileModal';
import { ExchangeRequestModal } from './components/ExchangeRequestModal';
import { MyExchangesScreen } from './components/MyExchangesScreen';
import { ExchangeSessionScreen } from './components/ExchangeSessionScreen';
import { SkillRequestsScreen } from './components/SkillRequestsScreen';
import { MySkillsScreen } from './components/MySkillsScreen';
import { SkillProgressScreen } from './components/SkillProgressScreen';
import { CommunityAchievementsScreen } from './components/CommunityAchievementsScreen';
import { ProfileSettingsScreen } from './components/ProfileSettingsScreen';
import { ExchangeAcceptedModal } from './components/ExchangeAcceptedModal';
import { WhatsAppStudentChatScreen } from './components/WhatsAppStudentChatScreen';
import { SessionReminderBanner } from './components/SessionReminderBanner';
import { OfflineIndicator } from './components/OfflineIndicator';
import { CheckCircle2, AlertCircle, GraduationCap } from 'lucide-react';
import { isUserRecipient, isUserInSession } from './utils/userFilter';
import { playSound } from './utils/audioEffects';

export default function App() {
  // Firebase Auth & Profile Gate State
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [needsProfileSetup, setNeedsProfileSetup] = useState(false);
  const [authScreenRequested, setAuthScreenRequested] = useState(false);

  // Navigation State
  const [currentView, setCurrentView] = useState<AppView>('home');

  // Real-time Firestore Data Streams
  const [students, setStudents] = useState<Student[]>([]);
  const [requests, setRequests] = useState<SkillRequest[]>([]);
  const [sessions, setSessions] = useState<ExchangeSession[]>([]);
  const [chats, setChats] = useState<RealChatThread[]>([]);

  // Search & Filter bridge state for Discover Screen
  const [discoverSearch, setDiscoverSearch] = useState('');
  const [discoverCategory, setDiscoverCategory] = useState<SkillCategory | 'All'>('All');

  // Requests Screen Tab & Highlight state
  const [requestsInitialTab, setRequestsInitialTab] = useState<'incoming' | 'outgoing'>('incoming');
  const [highlightedRequestId, setHighlightedRequestId] = useState<string | null>(null);

  // Modals & Active Session / Chat Bridge State
  const [selectedStudentForProfile, setSelectedStudentForProfile] = useState<Student | null>(null);
  const [selectedStudentForSwap, setSelectedStudentForSwap] = useState<Student | null>(null);
  const [acceptedModalSession, setAcceptedModalSession] = useState<ExchangeSession | null>(null);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [chatTargetPeer, setChatTargetPeer] = useState<Student | null>(null);
  const [pendingMeetId, setPendingMeetId] = useState<string | null>(() => {
    try {
      return new URLSearchParams(window.location.search).get('meet');
    } catch {
      return null;
    }
  });

  // Toast notifications
  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);

  const showToast = (message: string, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // 1. Firebase Auth State Listener
  useEffect(() => {
    let active = true;
    resolveGoogleRedirect();
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;

      if (!user) {
        setFirebaseUser(null);
        setCurrentUser(null);
        setNeedsProfileSetup(false);
        setProfileLoading(false);
        setAuthReady(true);
        setStudents([]);
        setRequests([]);
        setSessions([]);
        setChats([]);
        return;
      }

      setFirebaseUser(user);
      setProfileLoading(true);
      try {
        const profile = await fetchUserProfile(user);
        if (!active) return;
        if (profile && profile.profileCompleted) {
          setCurrentUser(profile);
          setNeedsProfileSetup(false);
        } else {
          setCurrentUser(profile);
          setNeedsProfileSetup(true);
          setAuthScreenRequested(true);
        }
      } catch (err) {
        console.error('Failed to load user profile:', err);
        if (!active) return;
        setNeedsProfileSetup(true);
        setAuthScreenRequested(true);
      } finally {
        if (active) {
          setProfileLoading(false);
          setAuthReady(true);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // 2. Real-Time Firestore Subscriptions once authenticated & onboarded
  useEffect(() => {
    if (
      !firebaseUser ||
      !firebaseUser.emailVerified ||
      !currentUser?.profileCompleted ||
      needsProfileSetup
    ) {
      return;
    }

    const uid = firebaseUser.uid;
    const unsubPeers = subscribePublicPeers(uid, setStudents);
    const unsubRequests = subscribeSkillRequests(uid, setRequests);
    const unsubSessions = subscribeSessions(uid, setSessions);
    const unsubChats = subscribeChats(uid, setChats);

    return () => {
      unsubPeers();
      unsubRequests();
      unsubSessions();
      unsubChats();
    };
  }, [firebaseUser, currentUser?.profileCompleted, needsProfileSetup]);

  // 3. Open deep-linked session (?meet=<sessionId>) once real sessions load
  useEffect(() => {
    if (!pendingMeetId || sessions.length === 0) return;
    const found = sessions.find((s) => s.id === pendingMeetId);
    if (found) {
      setActiveSessionId(found.id);
      setCurrentView('session');
      setPendingMeetId(null);
    }
  }, [pendingMeetId, sessions]);

  // Derived Real Achievements & Leaderboard
  const achievements = useMemo<Achievement[]>(() => {
    const completedCount = sessions.filter((s) => s.status === 'completed').length;
    const helped = currentUser?.studentsHelped || 0;
    const hours = currentUser?.learningHours || 0;
    const pts = currentUser?.points || 0;

    return [
      {
        id: 'ach_first_swap',
        title: 'First Peer Swap',
        description: 'Complete your first live skill exchange session with a classmate.',
        icon: '🤝',
        unlocked: completedCount >= 1 || helped >= 1,
        progress: Math.min(1, Math.max(completedCount, helped)),
        maxProgress: 1,
        category: 'Exchanges',
      },
      {
        id: 'ach_mentor_5',
        title: 'Campus Mentor',
        description: 'Accept or mentor 5 peer skill exchange requests.',
        icon: '🎓',
        unlocked: helped >= 5,
        progress: Math.min(5, helped),
        maxProgress: 5,
        category: 'Mentoring',
      },
      {
        id: 'ach_hours_10',
        title: 'Focused Learner',
        description: 'Log 10 hours of collaborative peer learning.',
        icon: '⏱️',
        unlocked: hours >= 10,
        progress: Math.min(10, hours),
        maxProgress: 10,
        category: 'Study Hours',
      },
      {
        id: 'ach_points_250',
        title: 'SkillSwap Leader',
        description: 'Reach 250 community points through live swaps.',
        icon: '🏆',
        unlocked: pts >= 250,
        progress: Math.min(250, pts),
        maxProgress: 250,
        category: 'Community',
      },
    ];
  }, [currentUser, sessions]);

  const leaderboard = useMemo<LeaderboardPeer[]>(() => {
    const pool: Array<{
      id: string;
      name: string;
      avatar: string;
      college: string;
      exchangesCount: number;
      points: number;
      topSkill: string;
    }> = [];

    if (currentUser) {
      pool.push({
        id: currentUser.id,
        name: currentUser.name,
        avatar: currentUser.avatar,
        college: currentUser.college,
        exchangesCount: currentUser.studentsHelped || 0,
        points: currentUser.points || 0,
        topSkill: currentUser.teachSkills?.[0] || 'Peer Mentoring',
      });
    }

    students.forEach((st) => {
      pool.push({
        id: st.id,
        name: st.name,
        avatar: st.avatar,
        college: st.college,
        exchangesCount: st.sessionsHelped || 0,
        points: Math.max(100, (st.sessionsHelped || 0) * 20 + 100),
        topSkill: st.teachSkills?.[0] || 'Peer Mentoring',
      });
    });

    return pool
      .sort((a, b) => b.points - a.points)
      .map((item, idx) => ({
        ...item,
        rank: idx + 1,
        badge: idx === 0 ? '🥇 Gold Mentor' : idx === 1 ? '🥈 Silver Peer' : '⭐ Active Peer',
      }));
  }, [currentUser, students]);

  // Complete Onboarding Profile
  const handleCompleteProfile = async (profile: UserProfile) => {
    if (!firebaseUser) return;
    const saved = await saveUserProfileToFirestore(firebaseUser, profile);
    setCurrentUser(saved);
    setNeedsProfileSetup(false);
    setAuthScreenRequested(false);
    setCurrentView('home');
    showToast(`Welcome to SkillSwap, ${saved.name.split(' ')[0]}!`);
  };

  // Sign Out
  const handleLogout = async () => {
    try {
      await signOutUser();
      setCurrentView('home');
      setAuthScreenRequested(true);
      showToast('Signed out successfully.');
    } catch (err) {
      console.error('Sign out failed:', err);
      showToast('Could not sign out. Please try again.', true);
    }
  };

  // Send Real Exchange Request to Firestore
  const handleSendExchangeRequest = async (
    newReqData: Omit<SkillRequest, 'id' | 'date'>
  ) => {
    if (!currentUser) return;
    const targetStudent: Student =
      students.find((s) => s.id === newReqData.toStudentId) || {
        id: newReqData.toStudentId,
        name: newReqData.toStudentName,
        college: newReqData.toStudentCollege || 'Campus Student',
        avatar: newReqData.toStudentAvatar,
        teachSkills: [newReqData.learnSkillWanted],
        learnSkills: [newReqData.teachSkillOffered],
        category: 'Programming',
        skillLevel: 'Intermediate',
        rating: 5.0,
        reviewsCount: 0,
        sessionsHelped: 0,
        bio: '',
        status: 'online',
        year: 'Student',
        availability: 'Flexible',
        previousExchanges: [],
        reviews: [],
      };

    const requestId = await sendSkillRequestToFirestore(currentUser, targetStudent, newReqData);
    setHighlightedRequestId(requestId);
    showToast(`Exchange proposal delivered to ${targetStudent.name}!`);
  };

  // Withdraw Pending Request
  const handleWithdrawRequest = async (requestId: string) => {
    try {
      await withdrawSkillRequestInFirestore(requestId);
      if (highlightedRequestId === requestId) {
        setHighlightedRequestId(null);
      }
      showToast('Exchange proposal withdrawn.');
    } catch (err) {
      console.error(err);
      showToast('Could not withdraw request.', true);
    }
  };

  // Accept Incoming Request & Provision Shared Session + Chat Thread
  const handleAcceptRequest = async (req: SkillRequest) => {
    if (!currentUser) return;
    try {
      const newSession = await acceptSkillRequestInFirestore(currentUser, req);
      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              points: prev.points + 15,
              studentsHelped: prev.studentsHelped + 1,
            }
          : prev
      );
      setAcceptedModalSession(newSession);
      playSound('success');
      showToast(`Accepted exchange with ${req.fromStudentName}! +15 pts earned`);
    } catch (err) {
      console.error(err);
      showToast('Failed to accept request. Please try again.', true);
    }
  };

  // Decline Incoming Request
  const handleDeclineRequest = async (requestId: string) => {
    try {
      await declineSkillRequestInFirestore(requestId);
      showToast('Proposal declined.');
    } catch (err) {
      console.error(err);
      showToast('Could not decline proposal.', true);
    }
  };

  // Update Session Goals / Notes / Link
  const handleUpdateSession = async (updatedSession: ExchangeSession) => {
    try {
      await updateSessionInFirestore(updatedSession);
    } catch (err) {
      console.error(err);
      showToast('Failed to save session changes.', true);
    }
  };

  // Complete Session
  const handleCompleteSession = async (sessionId: string) => {
    if (!currentUser) return;
    const target = sessions.find((s) => s.id === sessionId);
    if (!target) return;

    try {
      await completeSessionInFirestore(currentUser.id, target);
      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              points: prev.points + 20,
              skillsLearned: prev.skillsLearned + 1,
              learningHours: prev.learningHours + 2,
            }
          : prev
      );
      showToast('Session marked complete! You earned +20 points.');
    } catch (err) {
      console.error(err);
      showToast('Failed to mark session complete.', true);
    }
  };

  // End / Cancel Session
  const handleEndExchange = async (sessionId: string) => {
    try {
      await cancelSessionInFirestore(sessionId);
      setCurrentView('exchanges');
      showToast('Exchange session closed.');
    } catch (err) {
      console.error(err);
      showToast('Failed to close exchange.', true);
    }
  };

  // Save User Profile / Skills / Progress Updates
  const handleUpdateUser = async (updated: UserProfile, toastText: string) => {
    if (!firebaseUser) return;
    try {
      const saved = await saveUserProfileToFirestore(firebaseUser, updated);
      const statsChanged =
        currentUser &&
        (updated.points !== currentUser.points ||
          updated.learningHours !== currentUser.learningHours);

      if (statsChanged) {
        await updateUserProgressStatsInFirestore(
          firebaseUser.uid,
          updated.points,
          updated.learningHours
        );
        saved.points = updated.points;
        saved.learningHours = updated.learningHours;
      }

      setCurrentUser(saved);
      showToast(toastText);
    } catch (err) {
      console.error(err);
      showToast('Failed to save changes to your profile.', true);
    }
  };

  // Quick Connect / Quick Match
  const handleQuickMatch = (matchedPeer?: Student) => {
    const availablePeers = students.filter(
      (s) => (s.status === 'online' || s.status === 'available') && s.id !== currentUser?.id
    );
    const pool =
      availablePeers.length > 0
        ? availablePeers
        : students.filter((s) => s.id !== currentUser?.id);
    const targetPeer =
      matchedPeer ||
      [...pool].sort((a, b) => {
        const scoreA = (a.sessionsHelped || 0) * 10 + (a.reviewsCount || 0) * 2 + (a.rating || 0);
        const scoreB = (b.sessionsHelped || 0) * 10 + (b.reviewsCount || 0) * 2 + (b.rating || 0);
        return scoreB - scoreA;
      })[0];

    if (targetPeer) {
      setSelectedStudentForSwap(targetPeer);
      showToast(`Quick Connect: Ready to swap with ${targetPeer.name}!`);
    } else {
      showToast('No other peers registered yet. Share the app link with classmates!');
    }
  };

  // Loading Splash while Firebase Auth & Profile resolve
  if (!authReady || profileLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg animate-pulse">
          <GraduationCap className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">SkillSwap</h2>
          <p className="text-xs text-slate-500 mt-1">Connecting your student account...</p>
        </div>
      </div>
    );
  }

  // Auth Gate: Require verified Google Sign-In & Completed Student Profile
  if (
    !firebaseUser ||
    !firebaseUser.emailVerified ||
    needsProfileSetup ||
    !currentUser
  ) {
    if (!firebaseUser && !authScreenRequested) {
      return (
        <SplashScreen
          onGetStarted={() => setAuthScreenRequested(true)}
          onLogin={() => setAuthScreenRequested(true)}
        />
      );
    }

    return (
      <AuthScreen
        firebaseUser={firebaseUser}
        needsProfileSetup={needsProfileSetup}
        onCompleteProfile={handleCompleteProfile}
        onBack={() => setAuthScreenRequested(false)}
      />
    );
  }

  const currentActiveSession =
    sessions.find((s) => s.id === activeSessionId) || sessions[0];

  const pendingRequestsCount = requests.filter(
    (r) => isUserRecipient(r, currentUser) && r.status === 'pending'
  ).length;

  const activeExchangesCount = sessions.filter(
    (s) => isUserInSession(s, currentUser) && s.status === 'active'
  ).length;

  const unreadChatsCount = chats.reduce((sum, c) => sum + (c.unreadCount || 0), 0);

  const renderCurrentView = (isIPhone: boolean = false) => {
    switch (currentView) {
      case 'home':
        return (
          <HomeScreen
            currentUser={currentUser}
            students={students}
            sessions={sessions}
            activeExchangesCount={activeExchangesCount}
            pendingRequestsCount={pendingRequestsCount}
            onNavigate={setCurrentView}
            onSearchSkill={(term) => {
              setDiscoverSearch(term);
              setDiscoverCategory('All');
            }}
            onSelectCategory={(cat) => {
              setDiscoverCategory(cat);
              setDiscoverSearch('');
            }}
            onOpenStudentProfile={setSelectedStudentForProfile}
            onQuickMatch={handleQuickMatch}
            isIPhoneMode={isIPhone}
          />
        );

      case 'discover':
        return (
          <DiscoverScreen
            students={students}
            currentUser={currentUser}
            initialSearch={discoverSearch}
            initialCategory={discoverCategory}
            onOpenStudentProfile={setSelectedStudentForProfile}
            onRequestExchange={setSelectedStudentForSwap}
            onSwitchToQuickMatch={() => setCurrentView('quick-match')}
            isIPhoneMode={isIPhone}
          />
        );

      case 'quick-match':
        return (
          <QuickMatchScreen
            students={students}
            currentUser={currentUser}
            onOpenStudentProfile={setSelectedStudentForProfile}
            onRequestExchange={setSelectedStudentForSwap}
            onSwitchToGrid={() => setCurrentView('discover')}
            onShowToast={(msg) => showToast(msg)}
          />
        );

      case 'campus-hub':
        return (
          <CampusHubScreen
            currentUser={currentUser}
            students={students}
            onOpenStudentProfile={setSelectedStudentForProfile}
            onRequestExchange={(student) => setSelectedStudentForSwap(student)}
            onShowToast={(msg) => showToast(msg)}
            onOpenPassModal={() => setCurrentView('profile')}
          />
        );

      case 'exchanges':
        return (
          <MyExchangesScreen
            sessions={sessions}
            currentUser={currentUser}
            onOpenSession={(sess) => {
              setActiveSessionId(sess.id);
              setCurrentView('session');
            }}
            onNavigate={setCurrentView}
            isIPhoneMode={isIPhone}
          />
        );

      case 'chats':
        return (
          <WhatsAppStudentChatScreen
            currentUser={currentUser}
            students={students}
            chats={chats}
            initialPeerToChat={chatTargetPeer}
            onClearInitialPeerToChat={() => setChatTargetPeer(null)}
            sessions={sessions}
            onNavigate={setCurrentView}
            onOpenSession={(sessId) => {
              setActiveSessionId(sessId);
              setCurrentView('session');
            }}
          />
        );

      case 'session':
        if (!currentActiveSession) {
          return (
            <MyExchangesScreen
              sessions={sessions}
              currentUser={currentUser}
              onOpenSession={(sess) => {
                setActiveSessionId(sess.id);
                setCurrentView('session');
              }}
              onNavigate={setCurrentView}
              isIPhoneMode={isIPhone}
            />
          );
        }
        return (
          <ExchangeSessionScreen
            session={currentActiveSession}
            currentUser={currentUser}
            onBack={() => setCurrentView('exchanges')}
            onUpdateSession={handleUpdateSession}
            onCompleteSession={handleCompleteSession}
            onEndExchange={handleEndExchange}
          />
        );

      case 'requests':
        return (
          <SkillRequestsScreen
            requests={requests}
            students={students}
            currentUser={currentUser}
            initialTab={requestsInitialTab}
            highlightedRequestId={highlightedRequestId}
            onAcceptRequest={handleAcceptRequest}
            onDeclineRequest={handleDeclineRequest}
            onWithdrawRequest={handleWithdrawRequest}
            onOpenStudentProfile={setSelectedStudentForProfile}
            onOpenSessionMeet={(req) => {
              const sess = sessions.find(
                (s) =>
                  s.requestId === req.id ||
                  s.partnerId === req.fromStudentId ||
                  s.hostId === req.fromStudentId
              );
              if (sess) {
                setActiveSessionId(sess.id);
                setCurrentView('session');
              } else {
                setCurrentView('exchanges');
              }
            }}
            onNavigate={(view) => {
              if (view !== 'requests') {
                setHighlightedRequestId(null);
                setRequestsInitialTab('incoming');
              }
              setCurrentView(view);
            }}
            isIPhoneMode={isIPhone}
          />
        );

      case 'my-skills':
        return (
          <MySkillsScreen
            currentUser={currentUser}
            onUpdateUser={(updated) =>
              handleUpdateUser(updated, 'Skills and availability updated.')
            }
            isIPhoneMode={isIPhone}
          />
        );

      case 'progress':
        return (
          <SkillProgressScreen
            currentUser={currentUser}
            onUpdateUser={(updated) =>
              handleUpdateUser(updated, 'Personal learning progress updated!')
            }
            sessions={sessions}
            completedSessionsCount={
              sessions.filter((s) => s.status === 'completed').length
            }
            onNavigate={setCurrentView}
            isIPhoneMode={isIPhone}
          />
        );

      case 'community':
        return (
          <CommunityAchievementsScreen
            currentUser={currentUser}
            achievements={achievements}
            leaderboard={leaderboard}
            isIPhoneMode={isIPhone}
          />
        );

      case 'profile':
        return (
          <ProfileSettingsScreen
            currentUser={currentUser}
            onUpdateUser={(updated) =>
              handleUpdateUser(updated, 'Profile settings saved.')
            }
            onLogout={handleLogout}
            onNavigate={setCurrentView}
            isIPhoneMode={isIPhone}
          />
        );

      default:
        return (
          <HomeScreen
            currentUser={currentUser}
            students={students}
            sessions={sessions}
            activeExchangesCount={activeExchangesCount}
            pendingRequestsCount={pendingRequestsCount}
            onNavigate={setCurrentView}
            onSearchSkill={(term) => {
              setDiscoverSearch(term);
              setDiscoverCategory('All');
            }}
            onSelectCategory={(cat) => {
              setDiscoverCategory(cat);
              setDiscoverSearch('');
            }}
            onOpenStudentProfile={setSelectedStudentForProfile}
            onQuickMatch={handleQuickMatch}
          />
        );
    }
  };

  const activeSession = sessions.find((s) => s.status === 'active');

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      <OfflineIndicator />

      <HeaderNav
        currentView={currentView}
        onNavigate={setCurrentView}
        currentUser={currentUser}
        pendingRequestsCount={pendingRequestsCount}
        activeExchangesCount={activeExchangesCount}
        unreadChatsCount={unreadChatsCount}
        onLogout={handleLogout}
        isIPhoneMode={false}
      />

      {activeSession && (
        <SessionReminderBanner
          session={activeSession}
          onJoinSession={(sess) => {
            setActiveSessionId(sess.id);
            setCurrentView('session');
          }}
        />
      )}

      <main className="flex-1 w-full pb-20 lg:pb-10">
        {renderCurrentView(false)}
      </main>

      <BottomNav
        currentView={currentView}
        onNavigate={setCurrentView}
        pendingRequestsCount={pendingRequestsCount}
        activeExchangesCount={activeExchangesCount}
        unreadChatsCount={unreadChatsCount}
        forceVisible={false}
      />

      <StudentProfileModal
        student={selectedStudentForProfile}
        currentUser={currentUser}
        onClose={() => setSelectedStudentForProfile(null)}
        onRequestExchange={(student) => {
          setSelectedStudentForProfile(null);
          setSelectedStudentForSwap(student);
        }}
        onChatWithStudent={(student) => {
          setSelectedStudentForProfile(null);
          setChatTargetPeer(student);
          setCurrentView('chats');
        }}
      />

      <ExchangeRequestModal
        student={selectedStudentForSwap}
        currentUser={currentUser}
        onClose={() => setSelectedStudentForSwap(null)}
        onSubmitRequest={handleSendExchangeRequest}
        onViewSentRequests={() => {
          setSelectedStudentForSwap(null);
          setRequestsInitialTab('outgoing');
          setCurrentView('requests');
        }}
      />

      <ExchangeAcceptedModal
        session={acceptedModalSession}
        currentUser={currentUser}
        isOpen={!!acceptedModalSession}
        onClose={() => setAcceptedModalSession(null)}
        onJoinSession={(sess) => {
          setAcceptedModalSession(null);
          setActiveSessionId(sess.id);
          setCurrentView('session');
        }}
        onViewExchanges={() => {
          setAcceptedModalSession(null);
          setCurrentView('exchanges');
        }}
      />

      {toast && (
        <div
          className={`fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 backdrop-blur-md text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-semibold border animate-in fade-in slide-in-from-bottom-3 duration-200 ${
            toast.isError
              ? 'bg-red-900/95 border-red-700/60'
              : 'bg-slate-900/95 border-slate-700/60'
          }`}
        >
          {toast.isError ? (
            <AlertCircle className="w-4 h-4 text-red-300 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
