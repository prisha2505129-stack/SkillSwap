export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  timeFormatted: string;
  status: 'sent' | 'delivered' | 'read';
  type?: 'text' | 'voice' | 'image' | 'code' | 'session_invite';
  codeSnippet?: string;
  voiceDuration?: number;
}

export interface ChatThread {
  id: string;
  peerId: string;
  peerName: string;
  peerAvatar: string;
  peerCollege: string;
  peerDepartment?: string;
  peerRollNumber?: string;
  peerPhone?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  online: boolean;
  learningSkill: string;
  teachingSkill: string;
  sessionId?: string;
  messages: ChatMessage[];
}

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: 'chat_srec_120',
    peerId: 'srec_71812505120',
    peerName: 'Piyush Agarwal',
    peerAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
    peerCollege: 'Sri Ramakrishna Engineering College (SREC)',
    peerDepartment: 'CSE',
    peerRollNumber: '71812505120',
    peerPhone: '+91 98401 23456',
    lastMessage: 'Sure! Let us connect for the C++ STL vectors doubts at 5 PM today.',
    lastMessageTime: '10:42 AM',
    unreadCount: 1,
    online: true,
    learningSkill: 'C++ STL & Competitive Programming',
    teachingSkill: 'Full Stack Web Dev',
    sessionId: 'session_1',
    messages: [
      {
        id: 'm1',
        senderId: 'srec_71812505120',
        senderName: 'Piyush Agarwal',
        text: 'Hey Prisha! Saw your skill swap proposal for C++ DSA.',
        timestamp: '2026-10-12T10:30:00Z',
        timeFormatted: '10:30 AM',
        status: 'read',
      },
      {
        id: 'm2',
        senderId: 'user_me',
        senderName: 'Prisha S',
        text: 'Hi Piyush! Yes, I want to master tree traversals and dynamic programming.',
        timestamp: '2026-10-12T10:35:00Z',
        timeFormatted: '10:35 AM',
        status: 'read',
      },
      {
        id: 'm3',
        senderId: 'srec_71812505120',
        senderName: 'Piyush Agarwal',
        text: 'Sure! Let us connect for the C++ STL vectors doubts at 5 PM today.',
        timestamp: '2026-10-12T10:42:00Z',
        timeFormatted: '10:42 AM',
        status: 'delivered',
      },
    ],
  },
  {
    id: 'chat_srec_122',
    peerId: 'srec_71812505122',
    peerName: 'Poojasri S',
    peerAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
    peerCollege: 'Sri Ramakrishna Engineering College (SREC)',
    peerDepartment: 'AI & Data Science',
    peerRollNumber: '71812505122',
    peerPhone: '+91 98402 34567',
    lastMessage: 'Shared the Figma mobile design components with you!',
    lastMessageTime: 'Yesterday',
    unreadCount: 0,
    online: false,
    learningSkill: 'UI/UX Design in Figma',
    teachingSkill: 'Python Automation',
    sessionId: 'session_2',
    messages: [
      {
        id: 'p1',
        senderId: 'user_me',
        senderName: 'Prisha S',
        text: 'Poojasri, how do you handle auto-layout padding for mobile navigation bars?',
        timestamp: '2026-10-11T16:20:00Z',
        timeFormatted: '4:20 PM',
        status: 'read',
      },
      {
        id: 'p2',
        senderId: 'srec_71812505122',
        senderName: 'Poojasri S',
        text: 'Shared the Figma mobile design components with you!',
        timestamp: '2026-10-11T16:35:00Z',
        timeFormatted: '4:35 PM',
        status: 'read',
      },
    ],
  },
  {
    id: 'chat_srec_125',
    peerId: 'srec_71812505125',
    peerName: 'Pradeepa N',
    peerAvatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200&auto=format&fit=crop&q=80',
    peerCollege: 'Sri Ramakrishna Engineering College (SREC)',
    peerDepartment: 'CSE',
    peerRollNumber: '71812505125',
    peerPhone: '+91 98403 45678',
    lastMessage: 'Let us meet in the SREC 2nd floor library reading zone tomorrow morning.',
    lastMessageTime: 'Sunday',
    unreadCount: 0,
    online: true,
    learningSkill: 'Public Speaking & Presentations',
    teachingSkill: 'SQL Database Design',
    sessionId: 'session_3',
    messages: [
      {
        id: 'pd1',
        senderId: 'user_me',
        senderName: 'Prisha S',
        text: 'Ready for the upcoming tech symposium presentation prep?',
        timestamp: '2026-10-10T14:10:00Z',
        timeFormatted: '2:10 PM',
        status: 'read',
      },
      {
        id: 'pd2',
        senderId: 'srec_71812505125',
        senderName: 'Pradeepa N',
        text: 'Let us meet in the SREC 2nd floor library reading zone tomorrow morning.',
        timestamp: '2026-10-10T14:15:00Z',
        timeFormatted: '2:15 PM',
        status: 'read',
      },
    ],
  },
];
