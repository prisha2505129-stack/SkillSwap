import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Phone,
  Video,
  Send,
  Paperclip,
  CheckCheck,
  Search,
  Users,
  BookOpen,
  MapPin,
  ExternalLink,
  Code,
  FileText,
  X,
  MessageCircle,
} from 'lucide-react';
import { UserProfile, Student, ExchangeSession, AppView } from '../types';
import {
  RealChatThread,
  RealChatMessage,
  getDeterministicChatId,
  ensureChatThreadInFirestore,
  subscribeChatMessages,
  sendChatMessageToFirestore,
  markChatThreadReadInFirestore,
  markIncomingMessagesReadInFirestore,
} from '../services/firestoreService';
import { playSound } from '../utils/audioEffects';

interface WhatsAppStudentChatScreenProps {
  currentUser: UserProfile;
  students: Student[];
  chats: RealChatThread[];
  initialPeerToChat?: Student | null;
  onClearInitialPeerToChat?: () => void;
  sessions: ExchangeSession[];
  onNavigate: (view: AppView) => void;
  onOpenSession: (sessionId: string) => void;
}

export const WhatsAppStudentChatScreen: React.FC<WhatsAppStudentChatScreenProps> = ({
  currentUser,
  students,
  chats,
  initialPeerToChat,
  onClearInitialPeerToChat,
  sessions,
  onNavigate,
  onOpenSession,
}) => {
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<RealChatMessage[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'unread'>('all');
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [newChatSearch, setNewChatSearch] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const markedMessageIdsRef = useRef<Set<string>>(new Set());
  const clearingUnreadRef = useRef<string | null>(null);

  const activeThread = chats.find((t) => t.id === activeThreadId) || null;

  // Handle opening a chat directly from a Student Profile or Request
  useEffect(() => {
    if (!initialPeerToChat || !currentUser?.id) return;
    let cancelled = false;

    const openPeerThread = async () => {
      try {
        const chatId = await ensureChatThreadInFirestore(
          {
            id: currentUser.id,
            name: currentUser.name,
            avatar: currentUser.avatar,
          },
          {
            id: initialPeerToChat.id,
            name: initialPeerToChat.name,
            avatar: initialPeerToChat.avatar,
          },
          initialPeerToChat.teachSkills?.[0] || 'Skill Exchange',
          currentUser.teachSkills?.[0] || 'Peer Mentoring'
        );
        if (!cancelled) {
          setActiveThreadId(chatId);
          onClearInitialPeerToChat?.();
        }
      } catch (err) {
        console.error('Failed to open chat thread:', err);
      }
    };

    openPeerThread();
    return () => {
      cancelled = true;
    };
  }, [initialPeerToChat, currentUser, onClearInitialPeerToChat]);

  // Subscribe to real-time messages for the active chat thread
  useEffect(() => {
    if (!activeThreadId) {
      setMessages([]);
      return;
    }

    markedMessageIdsRef.current.clear();
    const unsubscribe = subscribeChatMessages(activeThreadId, (msgs) => {
      setMessages(msgs);
    });

    return () => {
      unsubscribe();
    };
  }, [activeThreadId]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (activeThreadId) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeThreadId, messages.length]);

  // Mark thread unread counter as read when opened or receiving messages while open
  useEffect(() => {
    if (!activeThread || !currentUser?.id) return;
    if (activeThread.unreadCount <= 0) {
      if (clearingUnreadRef.current === activeThread.id) {
        clearingUnreadRef.current = null;
      }
      return;
    }
    const key = `${activeThread.id}:${activeThread.unreadCount}`;
    if (clearingUnreadRef.current === key) return;
    clearingUnreadRef.current = key;

    markChatThreadReadInFirestore(activeThread, currentUser.id).catch((err) => {
      console.error('Failed to clear unread count:', err);
    });
  }, [activeThread, currentUser?.id]);

  // Mark incoming messages as read once per message ID
  useEffect(() => {
    if (!activeThreadId || !currentUser?.id || messages.length === 0) return;

    const unseen = messages.filter(
      (m) =>
        m.senderId !== currentUser.id &&
        m.status !== 'read' &&
        !markedMessageIdsRef.current.has(m.id)
    );

    if (unseen.length === 0) return;
    unseen.forEach((m) => markedMessageIdsRef.current.add(m.id));

    markIncomingMessagesReadInFirestore(activeThreadId, unseen, currentUser.id).catch((err) => {
      console.error('Failed to mark incoming messages read:', err);
    });
  }, [activeThreadId, messages, currentUser?.id]);

  const handleStartChatWithPeer = async (peer: Student) => {
    if (!currentUser?.id) return;
    playSound('click');
    setShowNewChatModal(false);
    setChatError(null);
    try {
      const chatId = await ensureChatThreadInFirestore(
        {
          id: currentUser.id,
          name: currentUser.name,
          avatar: currentUser.avatar,
        },
        {
          id: peer.id,
          name: peer.name,
          avatar: peer.avatar,
        },
        peer.teachSkills?.[0] || 'Skill Exchange',
        currentUser.teachSkills?.[0] || 'Peer Mentoring'
      );
      setActiveThreadId(chatId || getDeterministicChatId(currentUser.id, peer.id));
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : 'Unable to start chat right now.'
      );
    }
  };

  const handleSendMessage = async (
    customText?: string,
    msgType: 'text' | 'code' | 'location' | 'meet_invite' | 'document' = 'text',
    meetRoomId?: string
  ) => {
    const text = (customText ?? messageInput).trim();
    if (!text || !activeThread || !currentUser?.id || isSending) return;

    playSound('click');
    setIsSending(true);
    setChatError(null);

    if (!customText) {
      setMessageInput('');
    }
    setShowAttachMenu(false);

    try {
      await sendChatMessageToFirestore(
        {
          id: currentUser.id,
          name: currentUser.name,
          avatar: currentUser.avatar,
        },
        {
          id: activeThread.peerId,
          name: activeThread.peerName,
          avatar: activeThread.peerAvatar,
        },
        text.slice(0, 2000),
        msgType,
        meetRoomId
      );
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : 'Failed to send message. Please try again.'
      );
      if (!customText) {
        setMessageInput(text);
      }
    } finally {
      setIsSending(false);
    }
  };

  const linkedSession = activeThread
    ? sessions.find(
        (s) =>
          s.id === activeThread.sessionId ||
          ((s.hostId === activeThread.peerId || s.partnerId === activeThread.peerId) &&
            s.status === 'active')
      )
    : undefined;

  const handleInitiateCall = async (type: 'audio' | 'video') => {
    if (!activeThread) return;
    const targetSessionId = linkedSession?.id || activeThread.sessionId;
    const label =
      type === 'video'
        ? `📹 Started a live video session invite — join our workspace now!`
        : `📞 Sent an audio call invite — join our live session room!`;

    await handleSendMessage(label, 'meet_invite', targetSessionId);
    if (targetSessionId) {
      onOpenSession(targetSessionId);
    } else {
      onNavigate('exchanges');
    }
  };

  const filteredThreads = chats.filter((t) => {
    const q = searchQuery.toLowerCase();
    const matchQuery =
      t.peerName.toLowerCase().includes(q) ||
      t.learningSkill.toLowerCase().includes(q) ||
      t.lastMessage.toLowerCase().includes(q);
    if (activeFilter === 'unread') return matchQuery && t.unreadCount > 0;
    return matchQuery;
  });

  const filteredNewChatPeers = students.filter((s) => {
    if (s.id === currentUser.id) return false;
    const q = newChatSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.college.toLowerCase().includes(q) ||
      s.teachSkills.some((sk) => sk.toLowerCase().includes(q))
    );
  });

  const peerIsOnline = activeThread
    ? students.some((s) => s.id === activeThread.peerId && s.status === 'online')
    : false;

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-4rem)] lg:h-[calc(100vh-5rem)] flex flex-col bg-white sm:rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden font-sans">
      {/* New Chat Peer Picker Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 bg-emerald-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                <h3 className="font-bold text-sm">Start Chat with Registered Peer</h3>
              </div>
              <button
                onClick={() => setShowNewChatModal(false)}
                className="p-1.5 rounded-full hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 border-b border-slate-100">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={newChatSearch}
                  onChange={(e) => setNewChatSearch(e.target.value)}
                  placeholder="Search peers by name, college, or skill..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2">
              {filteredNewChatPeers.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <Users className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-semibold text-slate-700">
                    No other students registered yet
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Share the SkillSwap app link with classmates so they can sign in with Google and appear here.
                  </p>
                </div>
              ) : (
                filteredNewChatPeers.map((peer) => (
                  <button
                    key={peer.id}
                    onClick={() => handleStartChatWithPeer(peer)}
                    className="w-full p-3 rounded-xl hover:bg-emerald-50/70 flex items-center gap-3 text-left transition-colors cursor-pointer"
                  >
                    <img
                      src={peer.avatar}
                      alt={peer.name}
                      className="w-10 h-10 rounded-full object-cover ring-1 ring-slate-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-xs text-slate-900 truncate">{peer.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{peer.college}</p>
                      {peer.teachSkills.length > 0 && (
                        <p className="text-[10px] text-indigo-700 font-medium truncate mt-0.5">
                          Teaches: {peer.teachSkills.slice(0, 3).join(', ')}
                        </p>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        {/* LEFT PANE: Chats List */}
        <div
          className={`w-full md:w-80 lg:w-96 flex flex-col border-r border-slate-200 bg-white shrink-0 ${
            activeThreadId ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Header Bar */}
          <div className="p-3.5 sm:p-4 bg-emerald-700 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-extrabold tracking-tight">Peer Chats</h2>
                <p className="text-[10px] text-emerald-100 font-medium">Real-Time Student Messenger</p>
              </div>
            </div>

            <button
              onClick={() => setShowNewChatModal(true)}
              className="px-2.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer text-xs font-bold flex items-center gap-1.5"
              title="Start chat with a peer"
            >
              <Users className="w-4 h-4" />
              <span>New Chat</span>
            </button>
          </div>

          {/* Search & Filters */}
          <div className="p-3 bg-slate-50 border-b border-slate-200/80 shrink-0">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chats, skills, or peers..."
                className="w-full pl-9 pr-3 py-2 bg-white rounded-xl text-xs font-medium border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 text-slate-800 placeholder:text-slate-400"
              />
            </div>

            <div className="flex items-center gap-1.5 mt-2.5">
              <button
                onClick={() => setActiveFilter('all')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  activeFilter === 'all'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                All Chats
              </button>
              <button
                onClick={() => setActiveFilter('unread')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  activeFilter === 'unread'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                Unread
              </button>
            </div>
          </div>

          {/* Chat Threads List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {filteredThreads.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs space-y-3">
                <p>No live chat conversations yet.</p>
                <button
                  onClick={() => setShowNewChatModal(true)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs cursor-pointer hover:bg-emerald-700 transition-colors"
                >
                  Message a Peer
                </button>
              </div>
            ) : (
              filteredThreads.map((thread) => {
                const isSelected = thread.id === activeThreadId;
                const online = students.some((s) => s.id === thread.peerId && s.status === 'online');
                return (
                  <div
                    key={thread.id}
                    onClick={() => setActiveThreadId(thread.id)}
                    className={`flex items-center gap-3 p-3.5 transition-colors cursor-pointer select-none ${
                      isSelected
                        ? 'bg-emerald-50/70 border-l-4 border-emerald-600'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={thread.peerAvatar}
                        alt={thread.peerName}
                        className="w-12 h-12 rounded-full object-cover ring-2 ring-slate-100"
                      />
                      {online && (
                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-slate-900 text-sm truncate">
                          {thread.peerName}
                        </h4>
                        <span className="text-[10px] text-slate-400 font-medium shrink-0">
                          {thread.lastMessageTime}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-1.5 py-0.2 rounded shrink-0">
                          {thread.learningSkill}
                        </span>
                      </div>

                      <div className="flex items-center justify-between mt-1">
                        <p className="text-xs text-slate-500 truncate pr-2">
                          {thread.lastMessage}
                        </p>
                        {thread.unreadCount > 0 && (
                          <span className="w-4 h-4 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {thread.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANE: Conversation View */}
        {activeThread ? (
          <div className="flex-1 flex flex-col bg-slate-100 min-w-0">
            {/* Contact Header */}
            <div className="p-3 sm:p-3.5 bg-emerald-800 text-white flex items-center justify-between shrink-0 shadow-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  onClick={() => setActiveThreadId(null)}
                  className="md:hidden p-1.5 -ml-1 text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                <div className="relative shrink-0">
                  <img
                    src={activeThread.peerAvatar}
                    alt={activeThread.peerName}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-white/30"
                  />
                  {peerIsOnline && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-emerald-800" />
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="font-extrabold text-white text-sm leading-tight truncate">
                    {activeThread.peerName}
                  </h3>
                  <p className="text-[11px] text-emerald-200 truncate">
                    {peerIsOnline ? 'Active on SkillSwap' : 'Campus Peer Messenger'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleInitiateCall('audio')}
                  className="p-2 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
                  title="Send Audio Call Room Invite"
                >
                  <Phone className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleInitiateCall('video')}
                  className="p-2 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
                  title="Send Video Session Room Invite"
                >
                  <Video className="w-4 h-4" />
                </button>

                {(linkedSession?.id || activeThread.sessionId) && (
                  <button
                    onClick={() => onOpenSession((linkedSession?.id || activeThread.sessionId)!)}
                    className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition-all cursor-pointer backdrop-blur-md"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Open Session</span>
                  </button>
                )}
              </div>
            </div>

            {/* Session Quick Bar */}
            <div className="px-4 py-2 bg-emerald-50 border-b border-emerald-100 flex items-center justify-between text-xs text-emerald-900 shrink-0">
              <div className="flex items-center gap-2 truncate">
                <span className="text-xs">🔄</span>
                <span className="truncate">
                  Exchanging: <strong>{activeThread.learningSkill}</strong> for{' '}
                  <strong>{activeThread.teachingSkill}</strong>
                </span>
              </div>
              {(linkedSession?.id || activeThread.sessionId) && (
                <button
                  onClick={() => onOpenSession((linkedSession?.id || activeThread.sessionId)!)}
                  className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer shrink-0 ml-2"
                >
                  <span>Whiteboard & Goals</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Messages Stream */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 chat-wallpaper">
              <div className="flex justify-center">
                <span className="px-3 py-1 rounded-lg bg-white/80 backdrop-blur-xs text-[10px] font-bold text-slate-600 shadow-2xs uppercase tracking-wider">
                  Live Conversation
                </span>
              </div>

              {messages.length === 0 && (
                <div className="text-center py-8 text-xs text-slate-500">
                  Say hello to {activeThread.peerName.split(' ')[0]}! Messages sync across devices in real time.
                </div>
              )}

              {messages.map((msg) => {
                const isMe = msg.senderId === currentUser.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-md px-3.5 py-2 rounded-2xl text-xs sm:text-sm shadow-xs relative ${
                        isMe
                          ? 'bg-[#d9fdd3] text-slate-900 rounded-tr-none'
                          : 'bg-white text-slate-900 rounded-tl-none'
                      }`}
                    >
                      <p className="leading-relaxed break-words">{msg.text}</p>
                      {msg.type === 'meet_invite' && (
                        <button
                          type="button"
                          onClick={() => {
                            if (msg.meetRoomId) {
                              onOpenSession(msg.meetRoomId);
                            } else if (linkedSession?.id) {
                              onOpenSession(linkedSession.id);
                            } else {
                              onNavigate('exchanges');
                            }
                          }}
                          className="mt-2 w-full py-1.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Session Room</span>
                        </button>
                      )}
                      <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-slate-400">
                        <span>{msg.timeFormatted}</span>
                        {isMe && (
                          <CheckCheck
                            className={`w-3.5 h-3.5 ${
                              msg.status === 'read' ? 'text-sky-500' : 'text-slate-400'
                            }`}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-3 bg-white border-t border-slate-200/90 relative shrink-0">
              {chatError && (
                <div className="mb-2 px-3 py-1.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {chatError}
                </div>
              )}

              {showAttachMenu && (
                <div className="absolute bottom-16 left-4 bg-white rounded-2xl shadow-xl border border-slate-200 p-2.5 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-150 z-20">
                  <button
                    type="button"
                    onClick={() =>
                      handleSendMessage('📄 Shared a session study guide / notes link for review.', 'document')
                    }
                    className="p-2.5 rounded-xl hover:bg-slate-50 text-indigo-600 flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <FileText className="w-5 h-5" />
                    <span className="text-[10px] font-bold text-slate-700">Document</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleSendMessage('💻 Ready for pair programming! Let us share code in the session room.', 'code')
                    }
                    className="p-2.5 rounded-xl hover:bg-slate-50 text-emerald-600 flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <Code className="w-5 h-5" />
                    <span className="text-[10px] font-bold text-slate-700">Code</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleSendMessage('📍 Let us meet at the Campus Library (2nd Floor Study Spot)!', 'location')
                    }
                    className="p-2.5 rounded-xl hover:bg-slate-50 text-amber-600 flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <MapPin className="w-5 h-5" />
                    <span className="text-[10px] font-bold text-slate-700">Campus Spot</span>
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => setShowAttachMenu(!showAttachMenu)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Paperclip className="w-5 h-5" />
                </button>

                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  maxLength={2000}
                  placeholder="Type a real-time message to your peer..."
                  className="flex-1 px-4 py-2.5 bg-slate-100 rounded-2xl text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30 text-slate-900 placeholder:text-slate-400"
                />

                <button
                  type="submit"
                  disabled={!messageInput.trim() || isSending}
                  className="p-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white transition-all shadow-md cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="hidden md:flex flex-1 flex-col items-center justify-center p-8 text-center bg-slate-50 text-slate-500">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-3xl mb-4 shadow-sm">
              💬
            </div>
            <h3 className="text-lg font-bold text-slate-800">SkillSwap Student Messenger</h3>
            <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
              Select a peer conversation on the left or click &ldquo;New Chat&rdquo; to message any registered student in real time.
            </p>
            <button
              onClick={() => setShowNewChatModal(true)}
              className="mt-4 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm cursor-pointer transition-colors"
            >
              Start New Conversation
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
