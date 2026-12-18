/**
 * Security Rules Verification Suite for SkillSwap
 * Tests the Dirty Dozen adversarial payloads against the Eight Pillars ruleset.
 * Run against Firebase Rules Unit Testing emulator when available.
 */
export interface DirtyDozenCase {
  id: string;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  description: string;
  payload: Record<string, unknown>;
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    name: 'PII Cross-Read Attack',
    collection: 'users/userA',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'User B tries to read User A private PII (email, rollNumber, mobileNumber).',
    payload: { actorUid: 'userB', targetPath: 'users/userA' },
  },
  {
    id: 'DD-02',
    name: 'Ghost Field Injection on Profile',
    collection: 'publicProfiles/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'User A injects extra unwhitelisted field isAdmin: true.',
    payload: {
      uid: 'userA',
      name: 'Alice',
      college: 'SREC',
      category: 'Programming',
      skillLevel: 'Intermediate',
      teachSkills: ['Python'],
      learnSkills: ['React'],
      status: 'online',
      rating: 5,
      reviewsCount: 0,
      sessionsHelped: 0,
      points: 100,
      isPublic: true,
      isAdmin: true,
    },
  },
  {
    id: 'DD-03',
    name: 'Unverified Email Spoofing',
    collection: 'publicProfiles/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Token has email_verified: false.',
    payload: { actorUid: 'userA', email_verified: false },
  },
  {
    id: 'DD-04',
    name: 'Sender Spoofing on Request',
    collection: 'skillRequests/req_spoof',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'User B sends a skill request pretending fromUserId is userA.',
    payload: {
      fromUserId: 'userA',
      toUserId: 'userC',
      status: 'pending',
    },
  },
  {
    id: 'DD-05',
    name: 'Self-Request Attack',
    collection: 'skillRequests/req_self',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'User A attempts to send a skill request to themselves.',
    payload: {
      fromUserId: 'userA',
      toUserId: 'userA',
      status: 'pending',
    },
  },
  {
    id: 'DD-06',
    name: 'Orphaned Target Request',
    collection: 'skillRequests/req_orphan',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'User A sends a request to non-existent user ghost_999.',
    payload: {
      fromUserId: 'userA',
      toUserId: 'ghost_999',
      status: 'pending',
    },
  },
  {
    id: 'DD-07',
    name: 'State Shortcutting (Sender Self-Accept)',
    collection: 'skillRequests/req_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Sender (User A) attempts to mark their own outgoing request as accepted.',
    payload: { actorUid: 'userA', status: 'accepted' },
  },
  {
    id: 'DD-08',
    name: 'Terminal State Replay',
    collection: 'skillRequests/req_accepted',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Recipient attempts to revert an accepted request back to pending.',
    payload: { actorUid: 'userB', status: 'pending' },
  },
  {
    id: 'DD-09',
    name: 'Blanket List Query Scraping',
    collection: 'skillRequests',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'User C runs an unscoped list query over all skillRequests.',
    payload: { actorUid: 'userC', query: 'collection(db, "skillRequests")' },
  },
  {
    id: 'DD-10',
    name: 'Path Variable ID Poisoning',
    collection: 'skillRequests/bad..id$poison',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Invalid characters or oversized document ID.',
    payload: { documentId: 'bad..id$poison' },
  },
  {
    id: 'DD-11',
    name: 'Chat Message Impersonation',
    collection: 'chats/userA_userB/messages/msg_hijack',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Non-participant User C attempts to write into chat between User A and User B.',
    payload: { actorUid: 'userC', senderId: 'userC', text: 'hijack' },
  },
  {
    id: 'DD-12',
    name: 'Value Poisoning / Oversized Payload',
    collection: 'sessions/sess_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Participant attempts to write a 10,000-character notes payload.',
    payload: { actorUid: 'userA', notesLength: 10000 },
  },
];
