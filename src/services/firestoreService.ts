import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  increment,
  limit,
  Unsubscribe,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  DetailedSkill,
  ExchangeSession,
  LearningMethod,
  LearningStyleModality,
  SessionGoal,
  SkillCategory,
  SkillLevel,
  SkillRequest,
  Student,
  UserProfile,
} from '../types';

const VALID_CATEGORIES: SkillCategory[] = [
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

const VALID_LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

const VALID_METHODS: LearningMethod[] = [
  'Online',
  'In person',
  'Pair Programming',
  'Async Chat',
  'Project Sprint',
  'Quick Doubts',
  'Chat',
];

function clip(val: string | undefined | null, max: number, fallback = ''): string {
  const s = (val ?? fallback).toString().trim();
  return s.slice(0, max);
}

function clipNonEmpty(val: string | undefined | null, max: number, fallback: string): string {
  const s = (val ?? '').toString().trim();
  return (s.length > 0 ? s : fallback).slice(0, max);
}

function sanitizeSkillList(arr: string[] | undefined, maxItems = 12): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((s) => clip(s, 100))
    .filter((s) => s.length >= 1)
    .slice(0, maxItems);
}

function sanitizeFormats(arr: LearningMethod[] | undefined): LearningMethod[] {
  if (!Array.isArray(arr) || arr.length === 0) return ['Online', 'In person'];
  const filtered = arr.filter((m) => VALID_METHODS.includes(m)).slice(0, 7);
  return filtered.length > 0 ? filtered : ['Online'];
}

function normalizeCategory(cat: string | undefined): SkillCategory {
  if (cat && VALID_CATEGORIES.includes(cat as SkillCategory)) {
    return cat as SkillCategory;
  }
  return 'Programming';
}

function normalizeLevel(lvl: string | undefined): SkillLevel {
  if (lvl && VALID_LEVELS.includes(lvl as SkillLevel)) {
    return lvl as SkillLevel;
  }
  return 'Intermediate';
}

function normalizeMethod(method: string | undefined): LearningMethod {
  if (method && VALID_METHODS.includes(method as LearningMethod)) {
    return method as LearningMethod;
  }
  return 'Online';
}

export function buildDetailedSkills(
  teachSkills: string[],
  learnSkills: string[],
  category: SkillCategory,
  level: SkillLevel
): DetailedSkill[] {
  const teach: DetailedSkill[] = teachSkills.map((name, idx) => ({
    id: `teach_${idx}_${name.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    name,
    type: 'teach',
    category,
    level,
    description: `Peer mentoring and hands-on walkthroughs in ${name}.`,
    hoursSpent: 6,
    progressPercent: 85,
  }));
  const learn: DetailedSkill[] = learnSkills.map((name, idx) => ({
    id: `learn_${idx}_${name.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    name,
    type: 'learn',
    category,
    level: 'Beginner',
    description: `Actively looking to practice and master ${name} with a peer.`,
    hoursSpent: 2,
    progressPercent: 25,
  }));
  return [...teach, ...learn];
}

function formatTimestampLabel(ts: unknown): string {
  if (ts instanceof Timestamp) {
    const diffMs = Date.now() - ts.toMillis();
    if (diffMs < 60_000) return 'Just now';
    if (diffMs < 3_600_000) return `${Math.floor(diffMs / 60_000)}m ago`;
    if (diffMs < 86_400_000) return `${Math.floor(diffMs / 3_600_000)}h ago`;
    return ts.toDate().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  return 'Just now';
}

function timestampToMillis(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  return 0;
}

export function defaultAvatarForName(name: string): string {
  const encoded = encodeURIComponent(name || 'Student');
  return `https://ui-avatars.com/api/?name=${encoded}&background=4f46e5&color=ffffff&size=200&bold=true`;
}

// =========================================================================
// USER PROFILE & PUBLIC PEER DIRECTORY
// =========================================================================

export async function fetchUserProfile(firebaseUser: User): Promise<UserProfile | null> {
  const path = `users/${firebaseUser.uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    const teachSkills = Array.isArray(d.teachSkills) ? d.teachSkills : [];
    const learnSkills = Array.isArray(d.learnSkills) ? d.learnSkills : [];
    const category = normalizeCategory(d.category);
    const skillLevel = normalizeLevel(d.skillLevel);

    return {
      id: d.uid || firebaseUser.uid,
      name: d.name || firebaseUser.displayName || 'Student',
      email: d.email || firebaseUser.email || '',
      college: d.college || 'Sri Ramakrishna Engineering College (SREC)',
      department: d.department || 'Computer Science & Engineering',
      year: d.year || '2nd Year',
      avatar: d.avatar || firebaseUser.photoURL || defaultAvatarForName(d.name || 'Student'),
      bio: d.bio || '',
      points: typeof d.points === 'number' ? d.points : 100,
      skillsLearned: typeof d.skillsLearned === 'number' ? d.skillsLearned : 0,
      studentsHelped: typeof d.studentsHelped === 'number' ? d.studentsHelped : 0,
      learningHours: typeof d.learningHours === 'number' ? d.learningHours : 0,
      streakDays: typeof d.streakDays === 'number' ? d.streakDays : 1,
      rating: typeof d.rating === 'number' ? d.rating : 5.0,
      availability: d.availability || 'Weekday evenings & weekends',
      rollNumber: d.rollNumber || '',
      mobileNumber: d.mobileNumber || '',
      category,
      skillLevel,
      teachSkills,
      learnSkills,
      preferredFormats: sanitizeFormats(d.preferredFormats),
      preferredVenueOrTool: d.preferredVenueOrTool || 'Google Meet / SREC Central Library',
      preferredPace: d.preferredPace || 'Flexible Weekly Sessions',
      preferredDuration: d.preferredDuration || '45-60 mins (Standard)',
      learningStyle: (d.learningStyle as LearningStyleModality) || 'Hands-on Practice & Live Coding',
      profileCompleted: Boolean(d.profileCompleted),
      detailedSkills: buildDetailedSkills(teachSkills, learnSkills, category, skillLevel),
      settings: {
        notifications: {
          requests: d.notifyRequests !== false,
          sessions: d.notifySessions !== false,
          community: d.notifyCommunity !== false,
        },
        privacy: {
          publicProfile: d.isPublic !== false,
          allowDirectChat: d.allowDirectChat !== false,
          showOnlineStatus: true,
        },
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProfileToFirestore(
  firebaseUser: User,
  profile: UserProfile
): Promise<UserProfile> {
  const uid = firebaseUser.uid;
  const userRef = doc(db, 'users', uid);
  const pubRef = doc(db, 'publicProfiles', uid);
  const path = `users/${uid}`;

  try {
    const [existingUserSnap, existingPubSnap] = await Promise.all([
      getDoc(userRef),
      getDoc(pubRef),
    ]);

    const name = clipNonEmpty(profile.name || firebaseUser.displayName, 100, 'Student Peer');
    const email = clipNonEmpty(profile.email || firebaseUser.email, 200, 'student@campus.edu');
    const college = clipNonEmpty(
      profile.college,
      160,
      'Sri Ramakrishna Engineering College (SREC)'
    );
    const department = clip(profile.department, 100, 'Computer Science & Engineering');
    const year = clip(profile.year, 60, '2nd Year');
    const avatar = clipNonEmpty(
      profile.avatar || firebaseUser.photoURL,
      500,
      defaultAvatarForName(name)
    );
    const bio = clip(profile.bio, 500, 'Ready to teach and learn new skills with campus peers.');
    const availability = clip(profile.availability, 160, 'Weekday evenings & weekends');
    const category = normalizeCategory(profile.category);
    const skillLevel = normalizeLevel(profile.skillLevel);

    const teachFromDetailed = (profile.detailedSkills || [])
      .filter((s) => s.type === 'teach')
      .map((s) => s.name);
    const learnFromDetailed = (profile.detailedSkills || [])
      .filter((s) => s.type === 'learn')
      .map((s) => s.name);

    const teachSkills = sanitizeSkillList(
      teachFromDetailed.length > 0 ? teachFromDetailed : profile.teachSkills,
      12
    );
    const learnSkills = sanitizeSkillList(
      learnFromDetailed.length > 0 ? learnFromDetailed : profile.learnSkills,
      12
    );
    const preferredFormats = sanitizeFormats(profile.preferredFormats);
    const preferredVenueOrTool = clip(
      profile.preferredVenueOrTool,
      160,
      'Google Meet & Campus Library'
    );
    const preferredPace = clip(profile.preferredPace, 100, 'Flexible Weekly Sessions');
    const preferredDuration = clip(profile.preferredDuration, 80, '45-60 mins (Standard)');
    const learningStyle = clip(
      profile.learningStyle,
      100,
      'Hands-on Practice & Live Coding'
    );
    const rollNumber = clip(profile.rollNumber, 40, '');
    const mobileNumber = clip(profile.mobileNumber, 30, '');
    const isPublic = profile.settings?.privacy?.publicProfile !== false;
    const allowDirectChat = profile.settings?.privacy?.allowDirectChat !== false;
    const notifyRequests = profile.settings?.notifications?.requests !== false;
    const notifySessions = profile.settings?.notifications?.sessions !== false;
    const notifyCommunity = profile.settings?.notifications?.community !== false;

    const batch = writeBatch(db);

    if (!existingUserSnap.exists()) {
      batch.set(userRef, {
        uid,
        name,
        email,
        rollNumber,
        mobileNumber,
        college,
        department,
        year,
        avatar,
        bio,
        availability,
        category,
        skillLevel,
        teachSkills,
        learnSkills,
        preferredFormats,
        preferredVenueOrTool,
        preferredPace,
        preferredDuration,
        learningStyle,
        points: typeof profile.points === 'number' ? profile.points : 100,
        skillsLearned: typeof profile.skillsLearned === 'number' ? profile.skillsLearned : 0,
        studentsHelped: typeof profile.studentsHelped === 'number' ? profile.studentsHelped : 0,
        learningHours: typeof profile.learningHours === 'number' ? profile.learningHours : 0,
        streakDays: typeof profile.streakDays === 'number' ? profile.streakDays : 1,
        rating: typeof profile.rating === 'number' ? profile.rating : 5.0,
        profileCompleted: true,
        isPublic,
        allowDirectChat,
        notifyRequests,
        notifySessions,
        notifyCommunity,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(userRef, {
        name,
        rollNumber,
        mobileNumber,
        college,
        department,
        year,
        avatar,
        bio,
        availability,
        category,
        skillLevel,
        teachSkills,
        learnSkills,
        preferredFormats,
        preferredVenueOrTool,
        preferredPace,
        preferredDuration,
        learningStyle,
        profileCompleted: true,
        isPublic,
        allowDirectChat,
        notifyRequests,
        notifySessions,
        notifyCommunity,
        updatedAt: serverTimestamp(),
      });
    }

    if (!existingPubSnap.exists()) {
      batch.set(pubRef, {
        uid,
        name,
        college,
        department,
        year,
        avatar,
        bio,
        category,
        skillLevel,
        teachSkills,
        learnSkills,
        preferredFormats,
        preferredVenueOrTool,
        learningStyle,
        availability,
        status: 'online',
        rating: typeof profile.rating === 'number' ? profile.rating : 5.0,
        reviewsCount: 0,
        sessionsHelped: typeof profile.studentsHelped === 'number' ? profile.studentsHelped : 0,
        points: typeof profile.points === 'number' ? profile.points : 100,
        isPublic,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(pubRef, {
        name,
        college,
        department,
        year,
        avatar,
        bio,
        category,
        skillLevel,
        teachSkills,
        learnSkills,
        preferredFormats,
        preferredVenueOrTool,
        learningStyle,
        availability,
        status: 'online',
        isPublic,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();

    return {
      ...profile,
      id: uid,
      name,
      email,
      college,
      department,
      year,
      avatar,
      bio,
      availability,
      category,
      skillLevel,
      teachSkills,
      learnSkills,
      preferredFormats,
      preferredVenueOrTool,
      preferredPace,
      preferredDuration,
      learningStyle: learningStyle as LearningStyleModality,
      rollNumber,
      mobileNumber,
      profileCompleted: true,
      detailedSkills: buildDetailedSkills(teachSkills, learnSkills, category, skillLevel),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProgressStatsInFirestore(
  uid: string,
  points: number,
  learningHours: number
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const safePoints = Math.max(0, Math.min(1000000, Math.round(points)));
    const safeHours = Math.max(0, Math.round(learningHours));
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), {
      points: safePoints,
      learningHours: safeHours,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'publicProfiles', uid), {
      points: safePoints,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribePublicPeers(
  currentUid: string,
  onPeers: (students: Student[]) => void
): Unsubscribe {
  const path = 'publicProfiles';
  const q = query(
    collection(db, path),
    where('isPublic', '==', true),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const peers: Student[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        if (docSnap.id === currentUid || d.uid === currentUid) return;
        peers.push({
          id: docSnap.id,
          name: d.name || 'Campus Student',
          college: d.college || 'SREC Campus',
          department: d.department || '',
          year: d.year || 'Student',
          avatar: d.avatar || defaultAvatarForName(d.name || 'Student'),
          teachSkills: Array.isArray(d.teachSkills) ? d.teachSkills : [],
          learnSkills: Array.isArray(d.learnSkills) ? d.learnSkills : [],
          category: normalizeCategory(d.category),
          skillLevel: normalizeLevel(d.skillLevel),
          rating: typeof d.rating === 'number' ? d.rating : 5.0,
          reviewsCount: typeof d.reviewsCount === 'number' ? d.reviewsCount : 0,
          sessionsHelped: typeof d.sessionsHelped === 'number' ? d.sessionsHelped : 0,
          bio: d.bio || 'Excited to exchange skills!',
          status: d.status === 'busy' || d.status === 'available' ? d.status : 'online',
          availability: d.availability || 'Flexible evenings',
          previousExchanges: [],
          reviews: [],
          preferredFormats: sanitizeFormats(d.preferredFormats),
          preferredVenueOrTool: d.preferredVenueOrTool || 'Google Meet',
          learningStyle: d.learningStyle as LearningStyleModality,
        });
      });
      onPeers(peers);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

// =========================================================================
// SKILL REQUESTS (REAL-TIME CROSS-USER PROPOSALS)
// =========================================================================

function mapRequestDoc(id: string, d: Record<string, any>, currentUid: string): SkillRequest & { _sortMs: number } {
  return {
    id,
    fromStudentId: d.fromUserId,
    fromStudentName: d.fromName,
    fromStudentAvatar: d.fromAvatar || defaultAvatarForName(d.fromName),
    fromStudentCollege: d.fromCollege,
    toStudentId: d.toUserId,
    toStudentName: d.toName,
    toStudentAvatar: d.toAvatar || defaultAvatarForName(d.toName),
    toStudentCollege: d.toCollege,
    teachSkillOffered: d.teachSkillOffered,
    learnSkillWanted: d.learnSkillWanted,
    proposal: d.proposal,
    message: d.message,
    preferredMethod: normalizeMethod(d.preferredMethod),
    preferredTime: d.preferredTime || 'Flexible',
    preferredFormatDetails: {
      method: normalizeMethod(d.preferredMethod),
      platformOrVenue: d.platformOrVenue || 'Google Meet',
      sessionDuration: d.sessionDuration || '45-60 mins (Standard)',
      modalityStyle: d.learningStyle as LearningStyleModality,
      targetOutcome: d.targetOutcome,
    },
    status: d.status,
    date: formatTimestampLabel(d.createdAt),
    isIncoming: d.toUserId === currentUid,
    _sortMs: timestampToMillis(d.createdAt) || timestampToMillis(d.updatedAt),
  };
}

export function subscribeSkillRequests(
  uid: string,
  onRequests: (requests: SkillRequest[]) => void
): Unsubscribe {
  const path = 'skillRequests';
  const incomingMap = new Map<string, SkillRequest & { _sortMs: number }>();
  const outgoingMap = new Map<string, SkillRequest & { _sortMs: number }>();

  const emitMerged = () => {
    const merged = new Map<string, SkillRequest & { _sortMs: number }>();
    incomingMap.forEach((v, k) => merged.set(k, v));
    outgoingMap.forEach((v, k) => merged.set(k, v));
    const list = Array.from(merged.values())
      .filter((r) => r.status !== 'withdrawn')
      .sort((a, b) => b._sortMs - a._sortMs);
    onRequests(list);
  };

  const incomingQ = query(
    collection(db, path),
    where('toUserId', '==', uid),
    limit(50)
  );
  const outgoingQ = query(
    collection(db, path),
    where('fromUserId', '==', uid),
    limit(50)
  );

  const unsubIn = onSnapshot(
    incomingQ,
    (snap) => {
      incomingMap.clear();
      snap.forEach((docSnap) => {
        incomingMap.set(docSnap.id, mapRequestDoc(docSnap.id, docSnap.data(), uid));
      });
      emitMerged();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );

  const unsubOut = onSnapshot(
    outgoingQ,
    (snap) => {
      outgoingMap.clear();
      snap.forEach((docSnap) => {
        outgoingMap.set(docSnap.id, mapRequestDoc(docSnap.id, docSnap.data(), uid));
      });
      emitMerged();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );

  return () => {
    unsubIn();
    unsubOut();
  };
}

export async function sendSkillRequestToFirestore(
  fromUser: UserProfile,
  toStudent: Student,
  reqData: Omit<SkillRequest, 'id' | 'date'>
): Promise<string> {
  const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `skillRequests/${requestId}`;

  try {
    const payload = {
      fromUserId: clipNonEmpty(fromUser.id, 128, 'unknown'),
      fromName: clipNonEmpty(fromUser.name, 100, 'Student'),
      fromAvatar: clip(fromUser.avatar, 500, defaultAvatarForName(fromUser.name)),
      fromCollege: clipNonEmpty(fromUser.college, 160, 'Campus Student'),
      toUserId: clipNonEmpty(toStudent.id, 128, 'unknown'),
      toName: clipNonEmpty(toStudent.name, 100, 'Peer'),
      toAvatar: clip(toStudent.avatar, 500, defaultAvatarForName(toStudent.name)),
      toCollege: clipNonEmpty(toStudent.college, 160, 'Campus Student'),
      teachSkillOffered: clipNonEmpty(reqData.teachSkillOffered, 100, 'Peer Mentoring'),
      learnSkillWanted: clipNonEmpty(reqData.learnSkillWanted, 100, 'Skill Practice'),
      proposal: clipNonEmpty(reqData.proposal, 200, 'Skill Exchange Proposal'),
      message: clipNonEmpty(reqData.message, 1000, 'Let us swap skills!'),
      preferredMethod: normalizeMethod(reqData.preferredMethod),
      preferredTime: clip(reqData.preferredTime, 160, 'Flexible evenings'),
      platformOrVenue: clip(reqData.preferredFormatDetails?.platformOrVenue, 160, 'Google Meet'),
      sessionDuration: clip(reqData.preferredFormatDetails?.sessionDuration, 80, '45-60 mins'),
      learningStyle: clip(
        reqData.preferredFormatDetails?.modalityStyle,
        100,
        'Hands-on Practice & Live Coding'
      ),
      targetOutcome: clip(reqData.preferredFormatDetails?.targetOutcome, 200, 'Complete skill session'),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const batch = writeBatch(db);
    batch.set(doc(db, 'skillRequests', requestId), payload);
    await batch.commit();
    return requestId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function acceptSkillRequestInFirestore(
  currentUser: UserProfile,
  req: SkillRequest
): Promise<ExchangeSession> {
  const sessionId = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `skillRequests/${req.id}`;

  const now = new Date();
  const isoDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const weekday = now.toLocaleDateString('en-US', { weekday: 'long' });
  const monthShort = now.toLocaleDateString('en-US', { month: 'short' });
  const dayNum = now.getDate();
  const dateFormatted = `Today (${weekday}, ${monthShort} ${dayNum})`;

  const scheduledDate = clip(
    req.preferredTime ? `${req.preferredTime} · ${dateFormatted}` : dateFormatted,
    120
  );
  const scheduledTime = clip(
    req.preferredTime && req.preferredTime.includes(':') ? req.preferredTime : '5:00 PM - 6:15 PM',
    120
  );
  const meetCode = req.id.replace(/[^a-zA-Z0-9]/g, '').toLowerCase().slice(-6) || 'meet1';
  const locationOrLink = clip(`https://meet.google.com/skillswap-${meetCode}`, 300);

  const goals: SessionGoal[] = [
    { id: 'g1', text: clip(`Kickoff exchange session with ${req.fromStudentName}`, 300), completed: true },
    { id: 'g2', text: clip(`Review fundamentals of ${req.teachSkillOffered}`, 300), completed: false },
    { id: 'g3', text: clip(`Tutor ${req.fromStudentName} in ${req.learnSkillWanted}`, 300), completed: false },
    { id: 'g4', text: 'Share practice exercises and wrap up session review', completed: false },
  ];

  const notes = clip(`Proposal note: "${req.message}"`, 4000);

  try {
    const batch = writeBatch(db);

    batch.update(doc(db, 'skillRequests', req.id), {
      status: 'accepted',
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'sessions', sessionId), {
      requestId: req.id,
      hostId: currentUser.id,
      hostName: clipNonEmpty(currentUser.name, 100, 'Host'),
      hostAvatar: clip(currentUser.avatar, 500, defaultAvatarForName(currentUser.name)),
      hostCollege: clip(currentUser.college, 160, 'Campus Student'),
      partnerId: req.fromStudentId,
      partnerName: clipNonEmpty(req.fromStudentName, 100, 'Partner'),
      partnerAvatar: clip(req.fromStudentAvatar, 500, defaultAvatarForName(req.fromStudentName)),
      partnerCollege: clip(req.fromStudentCollege, 160, 'Campus Student'),
      skillLearning: clipNonEmpty(req.teachSkillOffered, 100, 'Skill'),
      skillSharing: clipNonEmpty(req.learnSkillWanted, 100, 'Skill'),
      status: 'active',
      method: normalizeMethod(req.preferredMethod),
      scheduledDate,
      scheduledTime,
      isoDate,
      durationMinutes: 60,
      locationOrLink,
      notes,
      progressPercent: 25,
      hoursLogged: 1.0,
      goals,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'users', currentUser.id), {
      points: increment(15),
      studentsHelped: increment(1),
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'publicProfiles', currentUser.id), {
      points: increment(15),
      sessionsHelped: increment(1),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    // Also ensure a chat thread exists between both users for immediate messaging
    await ensureChatThreadInFirestore(
      currentUser,
      {
        id: req.fromStudentId,
        name: req.fromStudentName,
        avatar: req.fromStudentAvatar,
      },
      req.teachSkillOffered,
      req.learnSkillWanted,
      sessionId
    );

    return {
      id: sessionId,
      requestId: req.id,
      hostId: currentUser.id,
      hostName: currentUser.name,
      hostAvatar: currentUser.avatar,
      hostCollege: currentUser.college,
      partnerId: req.fromStudentId,
      partnerName: req.fromStudentName,
      partnerAvatar: req.fromStudentAvatar,
      partnerCollege: req.fromStudentCollege,
      skillLearning: req.teachSkillOffered,
      skillSharing: req.learnSkillWanted,
      status: 'active',
      method: normalizeMethod(req.preferredMethod),
      scheduledDate,
      scheduledTime,
      isoDate,
      durationMinutes: 60,
      locationOrLink,
      goals,
      notes,
      progressPercent: 25,
      hoursLogged: 1.0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function declineSkillRequestInFirestore(requestId: string): Promise<void> {
  const path = `skillRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'skillRequests', requestId), {
      status: 'declined',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function withdrawSkillRequestInFirestore(requestId: string): Promise<void> {
  const path = `skillRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'skillRequests', requestId), {
      status: 'withdrawn',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// =========================================================================
// EXCHANGE SESSIONS (SHARED HOST & PARTNER SESSIONS)
// =========================================================================

function mapSessionDoc(id: string, d: Record<string, any>): ExchangeSession & { _sortMs: number } {
  return {
    id,
    requestId: d.requestId,
    hostId: d.hostId,
    hostName: d.hostName,
    hostAvatar: d.hostAvatar || defaultAvatarForName(d.hostName),
    hostCollege: d.hostCollege || '',
    partnerId: d.partnerId,
    partnerName: d.partnerName,
    partnerAvatar: d.partnerAvatar || defaultAvatarForName(d.partnerName),
    partnerCollege: d.partnerCollege || '',
    skillLearning: d.skillLearning,
    skillSharing: d.skillSharing,
    status: d.status,
    method: normalizeMethod(d.method),
    scheduledDate: d.scheduledDate || '',
    scheduledTime: d.scheduledTime || '',
    isoDate: d.isoDate,
    durationMinutes: d.durationMinutes || 60,
    locationOrLink: d.locationOrLink || '',
    goals: Array.isArray(d.goals) ? d.goals : [],
    notes: d.notes || '',
    progressPercent: typeof d.progressPercent === 'number' ? d.progressPercent : 0,
    completedAt: d.completedAt,
    hoursLogged: typeof d.hoursLogged === 'number' ? d.hoursLogged : 0,
    _sortMs: timestampToMillis(d.createdAt) || timestampToMillis(d.updatedAt),
  };
}

export function subscribeSessions(
  uid: string,
  onSessions: (sessions: ExchangeSession[]) => void
): Unsubscribe {
  const path = 'sessions';
  const hostMap = new Map<string, ExchangeSession & { _sortMs: number }>();
  const partnerMap = new Map<string, ExchangeSession & { _sortMs: number }>();

  const emitMerged = () => {
    const merged = new Map<string, ExchangeSession & { _sortMs: number }>();
    hostMap.forEach((v, k) => merged.set(k, v));
    partnerMap.forEach((v, k) => merged.set(k, v));
    const list = Array.from(merged.values())
      .filter((s) => s.status !== 'cancelled')
      .sort((a, b) => b._sortMs - a._sortMs);
    onSessions(list);
  };

  const hostQ = query(collection(db, path), where('hostId', '==', uid), limit(50));
  const partnerQ = query(collection(db, path), where('partnerId', '==', uid), limit(50));

  const unsubHost = onSnapshot(
    hostQ,
    (snap) => {
      hostMap.clear();
      snap.forEach((docSnap) => {
        hostMap.set(docSnap.id, mapSessionDoc(docSnap.id, docSnap.data()));
      });
      emitMerged();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );

  const unsubPartner = onSnapshot(
    partnerQ,
    (snap) => {
      partnerMap.clear();
      snap.forEach((docSnap) => {
        partnerMap.set(docSnap.id, mapSessionDoc(docSnap.id, docSnap.data()));
      });
      emitMerged();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );

  return () => {
    unsubHost();
    unsubPartner();
  };
}

export async function updateSessionInFirestore(session: ExchangeSession): Promise<void> {
  const path = `sessions/${session.id}`;
  try {
    const sanitizedGoals = (session.goals || []).slice(0, 25).map((g) => ({
      id: clipNonEmpty(g.id, 80, `g_${Date.now()}`),
      text: clipNonEmpty(g.text, 300, 'Goal'),
      completed: Boolean(g.completed),
    }));

    await updateDoc(doc(db, 'sessions', session.id), {
      goals: sanitizedGoals,
      notes: clip(session.notes, 4000),
      progressPercent: Math.max(0, Math.min(100, Math.round(session.progressPercent || 0))),
      locationOrLink: clip(session.locationOrLink, 300),
      hoursLogged: Math.max(0, Math.min(500, Number(session.hoursLogged) || 0)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function completeSessionInFirestore(
  uid: string,
  session: ExchangeSession
): Promise<void> {
  const path = `sessions/${session.id}`;
  try {
    const completedGoals = (session.goals || []).slice(0, 25).map((g) => ({
      id: clipNonEmpty(g.id, 80, `g_${Date.now()}`),
      text: clipNonEmpty(g.text, 300, 'Goal'),
      completed: true,
    }));
    const completedAt = clip(
      new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      80
    );

    const batch = writeBatch(db);
    batch.update(doc(db, 'sessions', session.id), {
      status: 'completed',
      progressPercent: 100,
      goals: completedGoals,
      completedAt,
      hoursLogged: Math.min(500, (Number(session.hoursLogged) || 0) + 1.5),
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'users', uid), {
      points: increment(20),
      skillsLearned: increment(1),
      learningHours: increment(2),
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'publicProfiles', uid), {
      points: increment(20),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cancelSessionInFirestore(sessionId: string): Promise<void> {
  const path = `sessions/${sessionId}`;
  try {
    await updateDoc(doc(db, 'sessions', sessionId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// =========================================================================
// REAL-TIME WHATSAPP-STYLE PEER CHAT
// =========================================================================

export interface RealChatThread {
  id: string;
  participant1Id: string;
  participant2Id: string;
  participant1Name: string;
  participant2Name: string;
  participant1Avatar: string;
  participant2Avatar: string;
  peerId: string;
  peerName: string;
  peerAvatar: string;
  learningSkill: string;
  teachingSkill: string;
  sessionId?: string;
  lastMessage: string;
  lastSenderId: string;
  lastMessageTime: string;
  unreadCount: number;
  unreadFor1: number;
  unreadFor2: number;
  _sortMs: number;
}

export interface RealChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  type: 'text' | 'code' | 'location' | 'meet_invite' | 'document';
  meetRoomId?: string;
  status: 'sent' | 'delivered' | 'read';
  timeFormatted: string;
}

export function getDeterministicChatId(uid1: string, uid2: string): string {
  return [uid1, uid2].sort().join('_');
}

function getOrderedParticipants(
  currentUser: { id: string; name: string; avatar: string },
  peer: { id: string; name: string; avatar: string }
) {
  const sorted = [
    {
      id: currentUser.id,
      name: clipNonEmpty(currentUser.name, 100, 'Student'),
      avatar: clip(currentUser.avatar, 500, defaultAvatarForName(currentUser.name)),
    },
    {
      id: peer.id,
      name: clipNonEmpty(peer.name, 100, 'Peer'),
      avatar: clip(peer.avatar, 500, defaultAvatarForName(peer.name)),
    },
  ].sort((a, b) => a.id.localeCompare(b.id));

  return { p1: sorted[0], p2: sorted[1] };
}

export async function ensureChatThreadInFirestore(
  currentUser: { id: string; name: string; avatar: string },
  peer: { id: string; name: string; avatar: string },
  learningSkill = 'Skill Exchange',
  teachingSkill = 'Peer Mentoring',
  sessionId = ''
): Promise<string> {
  const chatId = getDeterministicChatId(currentUser.id, peer.id);
  const chatRef = doc(db, 'chats', chatId);
  const path = `chats/${chatId}`;

  try {
    const snap = await getDoc(chatRef);
    const { p1, p2 } = getOrderedParticipants(currentUser, peer);

    if (!snap.exists()) {
      const batch = writeBatch(db);
      batch.set(chatRef, {
        participant1Id: p1.id,
        participant2Id: p2.id,
        participant1Name: p1.name,
        participant2Name: p2.name,
        participant1Avatar: p1.avatar,
        participant2Avatar: p2.avatar,
        learningSkill: clip(learningSkill, 100, 'Skill Exchange'),
        teachingSkill: clip(teachingSkill, 100, 'Peer Mentoring'),
        sessionId: clip(sessionId, 128, ''),
        lastMessage: 'Connected for a skill swap!',
        lastSenderId: currentUser.id,
        unreadFor1: 0,
        unreadFor2: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } else if (sessionId && !snap.data()?.sessionId) {
      await updateDoc(chatRef, {
        sessionId: clip(sessionId, 128),
        learningSkill: clip(learningSkill, 100),
        teachingSkill: clip(teachingSkill, 100),
        updatedAt: serverTimestamp(),
      });
    }

    return chatId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeChats(
  uid: string,
  onChats: (threads: RealChatThread[]) => void
): Unsubscribe {
  const path = 'chats';
  const map1 = new Map<string, RealChatThread>();
  const map2 = new Map<string, RealChatThread>();

  const mapDoc = (id: string, d: Record<string, any>): RealChatThread => {
    const isP1 = d.participant1Id === uid;
    return {
      id,
      participant1Id: d.participant1Id,
      participant2Id: d.participant2Id,
      participant1Name: d.participant1Name,
      participant2Name: d.participant2Name,
      participant1Avatar: d.participant1Avatar || defaultAvatarForName(d.participant1Name),
      participant2Avatar: d.participant2Avatar || defaultAvatarForName(d.participant2Name),
      peerId: isP1 ? d.participant2Id : d.participant1Id,
      peerName: isP1 ? d.participant2Name : d.participant1Name,
      peerAvatar: isP1
        ? d.participant2Avatar || defaultAvatarForName(d.participant2Name)
        : d.participant1Avatar || defaultAvatarForName(d.participant1Name),
      learningSkill: d.learningSkill || 'Skill Swap',
      teachingSkill: d.teachingSkill || 'Peer Mentoring',
      sessionId: d.sessionId || undefined,
      lastMessage: d.lastMessage || '',
      lastSenderId: d.lastSenderId || '',
      lastMessageTime: formatTimestampLabel(d.updatedAt),
      unreadCount: isP1 ? Number(d.unreadFor1 || 0) : Number(d.unreadFor2 || 0),
      unreadFor1: Number(d.unreadFor1 || 0),
      unreadFor2: Number(d.unreadFor2 || 0),
      _sortMs: timestampToMillis(d.updatedAt) || timestampToMillis(d.createdAt),
    };
  };

  const emit = () => {
    const merged = new Map<string, RealChatThread>();
    map1.forEach((v, k) => merged.set(k, v));
    map2.forEach((v, k) => merged.set(k, v));
    const sorted = Array.from(merged.values()).sort((a, b) => b._sortMs - a._sortMs);
    onChats(sorted);
  };

  const q1 = query(collection(db, path), where('participant1Id', '==', uid), limit(50));
  const q2 = query(collection(db, path), where('participant2Id', '==', uid), limit(50));

  const u1 = onSnapshot(
    q1,
    (snap) => {
      map1.clear();
      snap.forEach((docSnap) => map1.set(docSnap.id, mapDoc(docSnap.id, docSnap.data())));
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );

  const u2 = onSnapshot(
    q2,
    (snap) => {
      map2.clear();
      snap.forEach((docSnap) => map2.set(docSnap.id, mapDoc(docSnap.id, docSnap.data())));
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );

  return () => {
    u1();
    u2();
  };
}

export function subscribeChatMessages(
  chatId: string,
  onMessages: (messages: RealChatMessage[]) => void
): Unsubscribe {
  const path = `chats/${chatId}/messages`;
  const q = query(
    collection(db, 'chats', chatId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list: RealChatMessage[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        const ts = d.createdAt;
        const timeFormatted =
          ts instanceof Timestamp
            ? ts.toDate().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
            : 'Sending...';
        list.push({
          id: docSnap.id,
          senderId: d.senderId,
          senderName: d.senderName || 'Student',
          text: d.text || '',
          type: d.type || 'text',
          meetRoomId: d.meetRoomId,
          status: d.status || 'sent',
          timeFormatted,
        });
      });
      onMessages(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function sendChatMessageToFirestore(
  currentUser: { id: string; name: string; avatar: string },
  peer: { id: string; name: string; avatar: string },
  text: string,
  type: 'text' | 'code' | 'location' | 'meet_invite' | 'document' = 'text',
  meetRoomId?: string
): Promise<void> {
  const chatId = getDeterministicChatId(currentUser.id, peer.id);
  const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const chatRef = doc(db, 'chats', chatId);
  const msgRef = doc(db, 'chats', chatId, 'messages', msgId);
  const path = `chats/${chatId}/messages/${msgId}`;

  try {
    const chatSnap = await getDoc(chatRef);
    const { p1, p2 } = getOrderedParticipants(currentUser, peer);
    const isSenderP1 = currentUser.id === p1.id;
    const clippedText = clipNonEmpty(text, 2000, 'Hello!');
    const previewText = clip(clippedText, 500);

    const batch = writeBatch(db);

    if (!chatSnap.exists()) {
      batch.set(chatRef, {
        participant1Id: p1.id,
        participant2Id: p2.id,
        participant1Name: p1.name,
        participant2Name: p2.name,
        participant1Avatar: p1.avatar,
        participant2Avatar: p2.avatar,
        learningSkill: 'Skill Exchange',
        teachingSkill: 'Peer Mentoring',
        sessionId: '',
        lastMessage: previewText,
        lastSenderId: currentUser.id,
        unreadFor1: isSenderP1 ? 0 : 1,
        unreadFor2: isSenderP1 ? 1 : 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(chatRef, {
        lastMessage: previewText,
        lastSenderId: currentUser.id,
        ...(isSenderP1 ? { unreadFor2: increment(1), unreadFor1: 0 } : { unreadFor1: increment(1), unreadFor2: 0 }),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(msgRef, {
      senderId: currentUser.id,
      senderName: clipNonEmpty(currentUser.name, 100, 'Student'),
      text: clippedText,
      type,
      ...(meetRoomId ? { meetRoomId: clip(meetRoomId, 128) } : {}),
      status: 'sent',
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function markChatThreadReadInFirestore(
  thread: RealChatThread,
  currentUid: string
): Promise<void> {
  if (thread.unreadCount <= 0) return;
  const path = `chats/${thread.id}`;
  try {
    const isP1 = thread.participant1Id === currentUid;
    await updateDoc(doc(db, 'chats', thread.id), {
      ...(isP1 ? { unreadFor1: 0 } : { unreadFor2: 0 }),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markIncomingMessagesReadInFirestore(
  chatId: string,
  messages: RealChatMessage[],
  currentUid: string
): Promise<void> {
  const unreadIncoming = messages.filter(
    (m) => m.senderId !== currentUid && m.status !== 'read'
  );
  if (unreadIncoming.length === 0) return;
  const path = `chats/${chatId}/messages`;
  try {
    const batch = writeBatch(db);
    unreadIncoming.slice(0, 25).forEach((m) => {
      batch.update(doc(db, 'chats', chatId, 'messages', m.id), {
        status: 'read',
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
