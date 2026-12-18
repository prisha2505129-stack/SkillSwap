import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Share2,
  Monitor,
  MonitorUp,
  Hand,
  MessageSquare,
  Users,
  Settings,
  Maximize2,
  Check,
  Copy,
  Sparkles,
  ExternalLink,
  Code,
  Volume2,
  Play,
  RotateCcw,
  Send,
  Star,
  CheckCircle2,
  Plus,
  X,
  Pin,
  Download,
  AlertCircle,
  ArrowRight,
  PenTool,
  Layout,
  ShieldCheck,
  Activity,
  Smile,
  Info,
  Layers,
} from 'lucide-react';
import { ExchangeSession, SessionGoal } from '../types';
import { playSound } from '../utils/audioEffects';
import { PairProgrammingStudio } from './collab/PairProgrammingStudio';
import { CollaborativeWhiteboard } from './collab/CollaborativeWhiteboard';
import { GoogleMeetConnectorModal } from './GoogleMeetConnectorModal';
import {
  resolveGoogleMeetUrl,
  openRealGoogleMeet,
} from '../utils/googleMeetUtils';
import {
  createMicAudioAnalyzer,
  createSpeechRecognizer,
  MeetingSyncClient,
  WebRTCPeerManager,
  MeetParticipant,
} from '../utils/realtimeCollab';
import { executeCode } from '../utils/codeRunner';
import { getSessionPartnerDetails } from '../utils/userFilter';

interface GoogleMeetRoomProps {
  session: ExchangeSession;
  currentUser?: {
    name: string;
    avatar: string;
    college?: string;
    rollNumber?: string;
    id?: string;
    email?: string;
  };
  onBack: () => void;
  onUpdateSession: (updated: ExchangeSession) => void;
  onCompleteSession: (sessionId: string) => void;
}

interface ChatMessage {
  id: string;
  sender: string;
  avatar: string;
  time: string;
  text: string;
  isMe: boolean;
}

interface FloatingReaction {
  id: string;
  emoji: string;
  left: number; // percentage
}

type MeetingPhase = 'waiting' | 'in-call' | 'left';
type SidePanel = 'details' | 'people' | 'chat' | 'activities' | 'settings' | null;
type ActivityTab = 'whiteboard' | 'code' | 'goals' | 'notes';
type VirtualBackground = 'none' | 'blur' | 'campus' | 'library' | 'cyber';
type StageMode = 'video' | 'pair-programming' | 'whiteboard';

export const GoogleMeetRoom: React.FC<GoogleMeetRoomProps> = ({
  session,
  currentUser = {
    id: '',
    name: 'Student',
    avatar: '',
    college: 'Campus Student',
    rollNumber: '',
  },
  onBack,
  onUpdateSession,
  onCompleteSession,
}) => {
  // Partner Details relative to currentUser
  const partnerDetails = useMemo(() => {
    return getSessionPartnerDetails(session, currentUser as any);
  }, [session, currentUser]);

  // Meeting Code
  const [meetingCode] = useState<string>(() => {
    return `skp-${session.id.replace('session_', 'srec')}-edu`;
  });

  // Host Participant (Current User)
  const hostParticipant = useMemo<MeetParticipant>(() => {
    return {
      id: currentUser.id || currentUser.rollNumber || currentUser.name.toLowerCase().replace(/\s+/g, '_'),
      name: currentUser.name,
      avatar: currentUser.avatar,
      rollNumber: currentUser.rollNumber || '',
      college: currentUser.college || 'Campus Student',
      isHost: true,
      joinedAt: Date.now(),
    };
  }, [currentUser]);

  // Sync client & WebRTC refs
  const syncClientRef = useRef<MeetingSyncClient | null>(null);
  const rtcManagerRef = useRef<WebRTCPeerManager | null>(null);

  // Active Users in Room (must be >= 2 for meet to begin!)
  const [activeUsers, setActiveUsers] = useState<MeetParticipant[]>([hostParticipant]);
  const partnerUser = useMemo(() => {
    return activeUsers.find((u) => u.id !== hostParticipant.id) || null;
  }, [activeUsers, hostParticipant.id]);

  const hasTwoUsers = activeUsers.length >= 2;

  // Meeting starts directly in live call with webcam, mic, pair code and whiteboard
  const [meetingPhase, setMeetingPhase] = useState<MeetingPhase>('in-call');

  // Media States
  const [isMicOn, setIsMicOn] = useState<boolean>(true);
  const [isVideoOn, setIsVideoOn] = useState<boolean>(true);
  const [isScreenSharing, setIsScreenSharing] = useState<boolean>(false);
  const [isHandRaised, setIsHandRaised] = useState<boolean>(false);
  const [isCaptionsOn, setIsCaptionsOn] = useState<boolean>(false);
  const [virtualBg, setVirtualBg] = useState<VirtualBackground>('none');
  const [activePanel, setActivePanel] = useState<SidePanel>(null);
  const [activityTab, setActivityTab] = useState<ActivityTab>('whiteboard');
  const [stageMode, setStageMode] = useState<StageMode>('pair-programming');
  const [layoutMode, setLayoutMode] = useState<'grid' | 'spotlight' | 'sidebar'>('grid');
  const [isRemotePinned, setIsRemotePinned] = useState<boolean>(false);

  // Settings State: Audio, Video, Layout, Host Controls, Diagnostics
  const [settingsTab, setSettingsTab] = useState<'audio' | 'video' | 'general' | 'host' | 'diagnostics'>('audio');
  const [selectedMic, setSelectedMic] = useState<string>('Default - Internal Microphone (MacBook/Realtek)');
  const [selectedSpeaker, setSelectedSpeaker] = useState<string>('Default - Internal System Audio');
  const [selectedCamera, setSelectedCamera] = useState<string>('FaceTime HD / Integrated Webcam (1080p)');
  const [noiseCancellation, setNoiseCancellation] = useState<boolean>(true);
  const [echoCancellation, setEchoCancellation] = useState<boolean>(true);
  const [autoGainControl, setAutoGainControl] = useState<boolean>(true);
  const [sendResolution, setSendResolution] = useState<'720p' | '1080p' | '360p'>('720p');
  const [receiveResolution, setReceiveResolution] = useState<'720p' | '1080p' | '360p' | 'audio-only'>('720p');
  const [lowLightBoost, setLowLightBoost] = useState<boolean>(true);
  const [isSpeakerTesting, setIsSpeakerTesting] = useState<boolean>(false);
  const [showParticipantNames, setShowParticipantNames] = useState<boolean>(true);
  const [reactionSounds, setReactionSounds] = useState<boolean>(true);
  const [joinLeaveChimes, setJoinLeaveChimes] = useState<boolean>(true);

  // Host Controls Permissions
  const [quickAccess, setQuickAccess] = useState<boolean>(true);
  const [allowChatMessages, setAllowChatMessages] = useState<boolean>(true);
  const [allowScreenShare, setAllowScreenShare] = useState<boolean>(true);
  const [allowUnmute, setAllowUnmute] = useState<boolean>(true);
  const [allowVideo, setAllowVideo] = useState<boolean>(true);

  // Video Streams
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const waitingVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const screenVideoRef = useRef<HTMLVideoElement | null>(null);

  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean>(true);

  // Real Web Audio speech detection
  const [localIsSpeaking, setLocalIsSpeaking] = useState<boolean>(false);
  const [localAudioLevel, setLocalAudioLevel] = useState<number>(0);
  const [remoteIsSpeaking, setRemoteIsSpeaking] = useState<boolean>(false);

  // Timers
  const [callDuration, setCallDuration] = useState<number>(0);
  const [liveClockTime, setLiveClockTime] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  );

  // Real-time Chat
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState<string>('');
  const [unreadChatCount, setUnreadChatCount] = useState<number>(0);

  // Floating Reactions
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);
  const [showReactionMenu, setShowReactionMenu] = useState<boolean>(false);

  // Live Captions Stream
  const [liveCaptions, setLiveCaptions] = useState<string>('Captions are off. Turn on to transcribe speech.');

  // Goals & Notes
  const [goals, setGoals] = useState<SessionGoal[]>(session.goals || []);
  const [notes, setNotes] = useState<string>(session.notes || '');
  const [newGoalInput, setNewGoalInput] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [copiedInviteUrl, setCopiedInviteUrl] = useState<boolean>(false);

  // Google Meet Official Connection State
  const [showGoogleMeetHub, setShowGoogleMeetHub] = useState<boolean>(false);
  const [currentGoogleMeetUrl, setCurrentGoogleMeetUrl] = useState<string>(() => {
    return resolveGoogleMeetUrl(session.locationOrLink, session.id);
  });

  const handleUpdateGoogleMeetUrl = (newUrl: string) => {
    const cleanUrl = resolveGoogleMeetUrl(newUrl, session.id);
    setCurrentGoogleMeetUrl(cleanUrl);
    onUpdateSession({
      ...session,
      locationOrLink: cleanUrl,
    });
    syncClientRef.current?.send('UPDATE_MEET_URL', { meetUrl: cleanUrl });
  };

  // Code Activity State
  const [codeLanguage, setCodeLanguage] = useState<string>('python');
  const [codeContent, setCodeContent] = useState<string>(
    `# SkillSwap Peer Code Sandbox\n# Topic: ${session.skillSharing} & ${session.skillLearning}\n\ndef solution(data):\n    # Collaborating live with peer\n    return [x * 2 for x in data if x % 2 == 0]\n\nprint("Result:", solution([1, 2, 3, 4, 5, 6]))\n`
  );
  const [codeOutput, setCodeOutput] = useState<string>('');
  const [isRunningCode, setIsRunningCode] = useState<boolean>(false);

  // Post-meeting feedback state
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false);

  // 1. Initialize Sync Client and WebRTC Peer Connection
  useEffect(() => {
    const client = new MeetingSyncClient(meetingCode, hostParticipant);
    syncClientRef.current = client;

    // Listen for room updates (presence, users joining/leaving)
    const unsubscribeState = client.onStateChange((state) => {
      setActiveUsers(state.users);
      if (state.users.length >= 2) {
        playSound('meet-join');
      }
    });

    // Listen for incoming chat messages
    const unsubscribeChat = client.on('CHAT_MESSAGE', (payload) => {
      if (payload && payload.message) {
        setChatMessages((prev) => {
          if (prev.some((m) => m.id === payload.message.id)) return prev;
          return [...prev, { ...payload.message, isMe: false }];
        });
        playSound('notification');
        if (activePanel !== 'chat') {
          setUnreadChatCount((prev) => prev + 1);
        }
      }
    });

    // Listen for incoming floating reactions
    const unsubscribeReaction = client.on('REACTION', (payload) => {
      if (payload && payload.emoji) {
        triggerLocalReaction(payload.emoji);
      }
    });

    // Listen for remote speaking state
    const unsubscribeSpeaking = client.on('REMOTE_SPEAKING', (payload) => {
      setRemoteIsSpeaking(Boolean(payload.isSpeaking));
    });

    // WebRTC connection
    const rtcManager = new WebRTCPeerManager(client, hostParticipant.isHost ?? true);
    rtcManagerRef.current = rtcManager;

    rtcManager.onRemoteStream((stream) => {
      setRemoteStream(stream);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
      }
    });

    return () => {
      unsubscribeState();
      unsubscribeChat();
      unsubscribeReaction();
      unsubscribeSpeaking();
      rtcManager.destroy();
      client.leave();
    };
  }, [meetingCode, hostParticipant]);

  // 2. Request Local Webcam and Audio Stream
  useEffect(() => {
    let stream: MediaStream | null = null;
    let isCancelled = false;

    async function initCamera() {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
            audio: true,
          });
          if (!isCancelled) {
            setMediaStream(stream);
            setHasCameraPermission(true);
            if (waitingVideoRef.current) {
              waitingVideoRef.current.srcObject = stream;
            }
            if (localVideoRef.current) {
              localVideoRef.current.srcObject = stream;
            }
            rtcManagerRef.current?.setLocalStream(stream);
          }
        }
      } catch (err) {
        // Fallback stream enabled when webcam permission is not granted
        if (!isCancelled) {
          setHasCameraPermission(false);
        }
      }
    }

    initCamera();

    return () => {
      isCancelled = true;
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Sync Video Elements when refs or streams change
  useEffect(() => {
    if (mediaStream && localVideoRef.current && isVideoOn) {
      localVideoRef.current.srcObject = mediaStream;
    }
    if (mediaStream && waitingVideoRef.current && isVideoOn) {
      waitingVideoRef.current.srcObject = mediaStream;
    }
  }, [meetingPhase, mediaStream, isVideoOn]);

  useEffect(() => {
    if (remoteStream && remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream, meetingPhase]);

  // Video track enablement
  useEffect(() => {
    if (mediaStream) {
      mediaStream.getVideoTracks().forEach((t) => {
        t.enabled = isVideoOn;
      });
    }
  }, [isVideoOn, mediaStream]);

  // Audio track enablement
  useEffect(() => {
    if (mediaStream) {
      mediaStream.getAudioTracks().forEach((t) => {
        t.enabled = isMicOn;
      });
    }
  }, [isMicOn, mediaStream]);

  // Live Clock
  useEffect(() => {
    const tick = () => {
      setLiveClockTime(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
    };
    const clockInterval = setInterval(tick, 1000);
    return () => clearInterval(clockInterval);
  }, []);

  // In-Call Timer (ticks while in-call)
  useEffect(() => {
    if (meetingPhase !== 'in-call') return;
    const timer = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [meetingPhase]);

  // Real microphone audio analyzer using Web Audio API
  useEffect(() => {
    if (!isMicOn || !mediaStream) {
      setLocalIsSpeaking(false);
      setLocalAudioLevel(0);
      return;
    }

    const cleanup = createMicAudioAnalyzer(mediaStream, (volumePercent, isSpeaking) => {
      setLocalAudioLevel(volumePercent);
      setLocalIsSpeaking(isSpeaking);
      syncClientRef.current?.send('REMOTE_SPEAKING', { isSpeaking });
    });

    return cleanup;
  }, [isMicOn, mediaStream]);

  // Real Speech-to-Text Live Captions via browser Web Speech API
  useEffect(() => {
    if (meetingPhase !== 'in-call' || !isCaptionsOn) return;

    setLiveCaptions('Listening to microphone for real-time speech captions...');
    const recognizer = createSpeechRecognizer((text) => {
      setLiveCaptions(`${currentUser.name}: "${text}"`);
    });

    recognizer.start();
    return () => recognizer.stop();
  }, [meetingPhase, isCaptionsOn, currentUser.name]);

  const formatCallTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getPartnerInviteUrl = () => {
    return `${window.location.origin}${window.location.pathname}?meet=${session.id}`;
  };

  const handleCopyPartnerInvite = () => {
    playSound('click');
    navigator.clipboard?.writeText(getPartnerInviteUrl());
    setCopiedInviteUrl(true);
    setTimeout(() => setCopiedInviteUrl(false), 2500);
  };

  const handleTestSpeaker = () => {
    setIsSpeakerTesting(true);
    playSound('success');
    setTimeout(() => {
      setIsSpeakerTesting(false);
    }, 1800);
  };

  const handleDisconnectPartner = () => {
    if (!partnerUser) return;
    playSound('meet-leave');
    syncClientRef.current?.send('USER_LEAVE', { userId: partnerUser.id });
    const remaining = activeUsers.filter((u) => u.id !== partnerUser.id);
    setActiveUsers(remaining);
  };

  const handleLeaveMeeting = () => {
    playSound('meet-leave');
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
    }
    syncClientRef.current?.leave();
    setMeetingPhase('left');
  };

  const handleToggleMic = () => {
    playSound('click');
    setIsMicOn((prev) => !prev);
  };

  const handleToggleVideo = () => {
    playSound('click');
    setIsVideoOn((prev) => !prev);
  };

  const handleToggleHand = () => {
    const next = !isHandRaised;
    setIsHandRaised(next);
    if (next) {
      playSound('hand-raise');
      triggerLocalReaction('✋');
    } else {
      playSound('click');
    }
  };

  const handleToggleCaptions = () => {
    playSound('click');
    setIsCaptionsOn((prev) => !prev);
  };

  const handleToggleScreenShare = async () => {
    playSound('click');
    if (isScreenSharing) {
      setIsScreenSharing(false);
      if (screenVideoRef.current && screenVideoRef.current.srcObject) {
        const stream = screenVideoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
    } else {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
          const displayStream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
          });
          setIsScreenSharing(true);
          if (screenVideoRef.current) {
            screenVideoRef.current.srcObject = displayStream;
          }
          displayStream.getVideoTracks()[0].onended = () => {
            setIsScreenSharing(false);
          };
        } else {
          setIsScreenSharing(true);
        }
      } catch (e) {
        // Fallback to simulated screen share when browser display capture is not allowed
        setIsScreenSharing(true);
      }
    }
  };

  const triggerLocalReaction = (emoji: string) => {
    playSound('reaction');
    const newReaction: FloatingReaction = {
      id: `${Date.now()}_${Math.random()}`,
      emoji,
      left: 15 + Math.random() * 65,
    };
    setReactions((prev) => [...prev, newReaction]);

    setTimeout(() => {
      setReactions((prev) => prev.filter((r) => r.id !== newReaction.id));
    }, 3000);
  };

  const handleSendReaction = (emoji: string) => {
    triggerLocalReaction(emoji);
    syncClientRef.current?.send('REACTION', { emoji });
    setShowReactionMenu(false);
  };

  const handleSendChat = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;

    playSound('chat-ping');
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      sender: currentUser.name,
      avatar: currentUser.avatar,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: chatInput.trim(),
      isMe: true,
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setChatInput('');

    syncClientRef.current?.send('CHAT_MESSAGE', { message: newMsg });
  };

  const handleRunCode = async () => {
    playSound('click');
    setIsRunningCode(true);
    setCodeOutput('Executing code in browser sandbox...');

    try {
      const result = await executeCode(codeContent, codeLanguage);
      if (result.error) {
        setCodeOutput(`❌ Execution Error:\n${result.error}\n\nLogs:\n${result.logs.join('\n')}`);
      } else {
        playSound('reaction');
        setCodeOutput(
          `✅ Execution Success (${result.executionTimeMs}ms):\n${result.output || '(No standard output)'}\n\nLogs:\n${result.logs.join('\n')}`
        );
      }
    } catch (err: any) {
      setCodeOutput(`❌ Runtime Error: ${err.message || String(err)}`);
    } finally {
      setIsRunningCode(false);
    }
  };

  const handleDownloadNotes = () => {
    playSound('click');
    const noteContent = `======================================================
SKILLSWAP GOOGLE MEET COLLABORATION SUMMARY
======================================================
Room Code: ${meetingCode}
Topic: ${session.skillLearning} ↔ ${session.skillSharing}
Scheduled: ${session.scheduledDate} (${session.scheduledTime})
Call Duration: ${formatCallTime(callDuration)}

PARTICIPANTS (2/2 Logged In):
- Host: ${hostParticipant.name} (Roll: ${hostParticipant.rollNumber})
- Peer: ${partnerUser?.name || session.partnerName} (Roll: ${partnerUser?.rollNumber || 'SREC'})

MUTUAL LEARNING GOALS:
${goals.map((g, i) => `${i + 1}. [${g.completed ? 'X' : ' '}] ${g.text}`).join('\n')}

COLLABORATION NOTES:
${notes || 'No notes entered during this session.'}
======================================================
Generated on ${new Date().toLocaleString()}
`;

    const blob = new Blob([noteContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SkillSwap_Meeting_${meetingCode}_Notes.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  /* ========================================================================= */
  /* PHASE 1: WAITING ROOM (Meeting begins ONLY when two users log in!)        */
  /* ========================================================================= */
  if (meetingPhase === 'waiting') {
    return (
      <div className="min-h-screen bg-[#202124] text-white flex flex-col font-sans select-none relative">
        {/* Top Header Bar */}
        <header className="h-16 px-4 sm:px-6 flex items-center justify-between border-b border-[#3c4043] bg-[#202124] z-10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <svg className="w-7 h-7" viewBox="0 0 48 48" fill="none">
                <path d="M42 14L32 21.5V14C32 12.3431 30.6569 11 29 11H9C7.34315 11 6 12.3431 6 14V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V26.5L42 34V14Z" fill="#00AC47"/>
                <path d="M32 21.5L42 14V34L32 26.5V21.5Z" fill="#00832D"/>
                <path d="M29 11H9C7.34315 11 6 12.3431 6 14V24H32V14C32 12.3431 30.6569 11 29 11Z" fill="#EA4335"/>
                <path d="M32 24H6V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V24Z" fill="#2684FC"/>
                <path d="M32 24H22V37H29C30.6569 37 32 35.6569 32 34V24Z" fill="#0066DA"/>
                <path d="M6 24V34C6 35.6569 7.34315 37 9 37H16V24H6Z" fill="#00AC47"/>
                <path d="M22 11H9C7.34315 11 6 12.3431 6 14V17H32V14C32 12.3431 30.6569 11 29 11H22Z" fill="#FFBA00"/>
              </svg>
              <span className="text-lg font-medium text-[#e8eaed]">Google Meet</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Google Meet Audio & Video Check</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[#9aa0a6] hidden sm:inline">{meetingCode}</span>
            <button
              onClick={onBack}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-[#9aa0a6] hover:text-white hover:bg-[#303134] transition-colors cursor-pointer"
            >
              Exit to Exchanges
            </button>
          </div>
        </header>

        {/* Informative Banner */}
        <div className="bg-[#1e1f22] border-b border-[#3c4043] px-4 py-2.5 flex items-center justify-between text-xs text-[#bdc1c6]">
          <div className="flex items-center gap-2 max-w-2xl">
            <Video className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Your meeting room is ready. Click <strong>Join Now</strong> to enter. Your partner ({partnerDetails.peerName}) can connect anytime.
            </span>
          </div>
          <button
            onClick={() => {
              playSound('meet-join');
              setMeetingPhase('in-call');
            }}
            className="px-4 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <span>Join Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Main Waiting Room Stage */}
        <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-center space-y-6">
          <div className="text-center space-y-1.5 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold border border-indigo-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Skill Exchange: {partnerDetails.myLearningSkill} ↔ {partnerDetails.myTeachingSkill}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
              Ready to Join Google Meet?
            </h1>
            <p className="text-xs sm:text-sm text-[#9aa0a6]">
              {hostParticipant.name} is ready. Join now to collaborate with {partnerDetails.peerName}.
            </p>
          </div>

          {/* Participant Cards Side-by-Side */}
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto">
            {/* Tile 1: You (Logged In) */}
            <div className="bg-[#303134] rounded-2xl p-5 border border-emerald-500/40 shadow-xl flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#3c4043]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    You (Logged In)
                  </span>
                </div>
                <span className="text-[11px] text-[#9aa0a6]">Host • Roll: {hostParticipant.rollNumber}</span>
              </div>

              {/* Video Preview */}
              <div className="aspect-video bg-[#202124] rounded-xl overflow-hidden relative flex items-center justify-center border border-[#3c4043]">
                {isVideoOn ? (
                  <video
                    ref={waitingVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover transform -scale-x-100"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-[#1a73e8] text-white flex items-center justify-center text-2xl font-bold">
                    {hostParticipant.name.charAt(0)}
                  </div>
                )}

                {/* Local Speaking Waves */}
                {localIsSpeaking && isMicOn && (
                  <div className="absolute inset-0 border-4 border-emerald-400/70 pointer-events-none rounded-xl animate-pulse" />
                )}

                <div className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-sm px-2.5 py-1 rounded text-[11px] text-white flex items-center gap-2 font-medium">
                  {isMicOn ? (
                    <div className="flex items-center gap-1">
                      <Mic className="w-3 h-3 text-emerald-400" />
                      <div className="flex items-center gap-0.5">
                        <span className={`w-1 h-2 rounded-full ${localAudioLevel > 15 ? 'bg-emerald-400' : 'bg-gray-500'}`} />
                        <span className={`w-1 h-3 rounded-full ${localAudioLevel > 35 ? 'bg-emerald-400' : 'bg-gray-500'}`} />
                        <span className={`w-1 h-2 rounded-full ${localAudioLevel > 55 ? 'bg-emerald-400' : 'bg-gray-500'}`} />
                      </div>
                    </div>
                  ) : (
                    <MicOff className="w-3 h-3 text-red-400" />
                  )}
                  <span>{hostParticipant.name}</span>
                </div>
              </div>

              {/* Media Controls & Join Button */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleToggleMic}
                    className={`p-2.5 rounded-full cursor-pointer transition-colors ${
                      isMicOn ? 'bg-[#3c4043] text-white hover:bg-[#4a4d52]' : 'bg-red-500 text-white hover:bg-red-600'
                    }`}
                    title="Toggle Microphone"
                  >
                    {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={handleToggleVideo}
                    className={`p-2.5 rounded-full cursor-pointer transition-colors ${
                      isVideoOn ? 'bg-[#3c4043] text-white hover:bg-[#4a4d52]' : 'bg-red-500 text-white hover:bg-red-600'
                    }`}
                    title="Toggle Camera"
                  >
                    {isVideoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  onClick={() => {
                    playSound('meet-join');
                    setMeetingPhase('in-call');
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#1a73e8] hover:bg-[#1b66c9] text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer active:scale-95"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Join Call Now</span>
                </button>
              </div>
            </div>

            {/* Tile 2: Second Participant */}
            <div className="bg-[#303134] rounded-2xl p-5 border border-[#3c4043] shadow-xl flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#3c4043]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                    Learning Partner
                  </span>
                </div>
                <span className="text-[11px] text-[#9aa0a6]">{partnerDetails.peerCollege}</span>
              </div>

              <div className="aspect-video bg-[#202124] rounded-xl flex flex-col items-center justify-center p-6 text-center space-y-3 border border-[#3c4043]">
                <div className="relative">
                  <img
                    src={partnerDetails.peerAvatar}
                    alt={partnerDetails.peerName}
                    className="w-16 h-16 rounded-full object-cover ring-2 ring-indigo-400/60"
                  />
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#202124] flex items-center justify-center text-[10px] font-bold text-white">
                    ✓
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">{partnerDetails.peerName}</h4>
                  <p className="text-xs text-[#9aa0a6] mt-0.5">{partnerDetails.peerCollege}</p>
                </div>
                <span className="text-[11px] text-emerald-300 font-semibold px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Access Enabled • Ready to Join</span>
                </span>
              </div>

              {/* Quick Info & Link Share */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs text-[#9aa0a6]">
                  <span>Exchange: {partnerDetails.myLearningSkill}</span>
                  <span className="font-mono">{session.scheduledTime}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCopyPartnerInvite}
                    className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                  >
                    {copiedInviteUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedInviteUrl ? 'Invite Copied' : `Copy Invite for ${partnerDetails.peerName.split(' ')[0]}`}</span>
                  </button>

                  <a
                    href={getPartnerInviteUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playSound('click')}
                    className="py-2 px-3 rounded-xl bg-[#3c4043] hover:bg-[#4a4d52] text-[#e8eaed] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer no-underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open in New Tab</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Action Center: Real Meeting Entry & Share Link */}
          <div className="w-full max-w-4xl mx-auto bg-[#1e1f22] p-5 sm:p-6 rounded-2xl border border-[#3c4043] space-y-4 shadow-2xl">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8ab4f8] flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>Meeting Launch & Direct Access</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Option A: Enter Room Now */}
              <div className="p-4 rounded-xl bg-[#282a2e] border border-[#3c4043] flex flex-col justify-between space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Video className="w-4 h-4 text-emerald-400" />
                    <span>Enter Meeting Room Now</span>
                  </h4>
                  <p className="text-[11px] text-[#9aa0a6] mt-1">
                    Join the live workspace immediately. Your whiteboard, pair programming code studio, chat, and session notes are ready:
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => {
                      playSound('meet-join');
                      setMeetingPhase('in-call');
                    }}
                    className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Video className="w-4 h-4" />
                    <span>Enter Room</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playSound('meet-join');
                      openRealGoogleMeet(currentGoogleMeetUrl, true);
                    }}
                    className="py-3 px-4 rounded-xl bg-[#1a73e8] hover:bg-[#1b66c9] text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md"
                    title="Launch official Google Meet call (meet.google.com)"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" fill="none">
                      <path d="M42 14L32 21.5V14C32 12.3431 30.6569 11 29 11H9C7.34315 11 6 12.3431 6 14V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V26.5L42 34V14Z" fill="#00AC47" />
                      <path d="M32 21.5L42 14V34L32 26.5V21.5Z" fill="#00832D" />
                      <path d="M29 11H9C7.34315 11 6 12.3431 6 14V24H32V14C32 12.3431 30.6569 11 29 11Z" fill="#EA4335" />
                      <path d="M32 24H6V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V24Z" fill="#2684FC" />
                    </svg>
                    <span>Launch Google Meet (External Call)</span>
                  </button>
                </div>
                <p className="text-[10px] text-center text-[#9aa0a6]">
                  Live video, audio analyzer, screen share, and peer chat ready
                </p>
              </div>

              {/* Option B: Share Link */}
              <div className="p-4 rounded-xl bg-[#282a2e] border border-[#3c4043] flex flex-col justify-between space-y-3">
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Share2 className="w-4 h-4 text-indigo-400" />
                    <span>Share Meeting Link</span>
                  </h4>
                  <p className="text-[11px] text-[#9aa0a6] mt-1">
                    Send this link to {partnerDetails.peerName} to join from their phone, tablet, or browser:
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={getPartnerInviteUrl()}
                    className="flex-1 bg-[#18191c] px-3 py-1.5 rounded-lg text-[11px] font-mono text-[#bdc1c6] border border-[#3c4043] truncate select-all focus:outline-none"
                  />
                  <button
                    onClick={handleCopyPartnerInvite}
                    className="px-3 py-1.5 rounded-lg bg-[#303134] hover:bg-[#3c4043] text-white text-xs font-medium transition-colors cursor-pointer shrink-0 flex items-center gap-1"
                  >
                    {copiedInviteUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedInviteUrl ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <a
                  href={getPartnerInviteUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playSound('click')}
                  className="w-full py-2.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 text-xs font-semibold border border-indigo-500/40 transition-colors cursor-pointer flex items-center justify-center gap-1.5 no-underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Room in New Tab</span>
                </a>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  /* ========================================================================= */
  /* PHASE 2: POST-MEETING RECAP ("You left the meeting")                      */
  /* ========================================================================= */
  if (meetingPhase === 'left') {
    return (
      <div className="min-h-screen bg-[#202124] text-white flex flex-col items-center justify-center p-4 sm:p-6 font-sans select-none">
        <div className="w-full max-w-md bg-[#303134] rounded-3xl p-8 border border-[#3c4043] shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-[#3c4043] text-white flex items-center justify-center mx-auto text-2xl">
            👋
          </div>

          <div>
            <h2 className="text-2xl font-normal text-[#e8eaed]">You left the meeting</h2>
            <p className="text-xs text-[#9aa0a6] mt-1">Meeting code: {meetingCode}</p>
          </div>

          {/* Session Summary Card */}
          <div className="bg-[#202124] p-5 rounded-2xl border border-[#3c4043] text-left space-y-3">
            <span className="text-[11px] font-semibold text-[#8ab4f8] uppercase tracking-wider block">
              Exchange Session Accomplished
            </span>
            <div className="flex items-center justify-between text-xs text-[#bdc1c6]">
              <span>Duration on call:</span>
              <span className="font-mono text-white font-bold">{formatCallTime(callDuration)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#bdc1c6]">
              <span>Goals Completed:</span>
              <span className="font-bold text-emerald-400">
                {goals.filter((g) => g.completed).length} / {goals.length}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#bdc1c6]">
              <span>Community Points Earned:</span>
              <span className="font-bold text-amber-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                +20 Points
              </span>
            </div>
          </div>

          {/* Peer Feedback Rating */}
          <div className="space-y-2 pt-2">
            <span className="text-xs text-[#9aa0a6]">
              Rate your learning session with {partnerUser?.name || session.partnerName}:
            </span>
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => {
                    playSound('click');
                    setFeedbackRating(star);
                    setFeedbackSubmitted(true);
                  }}
                  className="p-1 text-2xl transition-transform hover:scale-125 cursor-pointer"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= feedbackRating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-[#5f6368]'
                    }`}
                  />
                </button>
              ))}
            </div>
            {feedbackSubmitted && (
              <p className="text-xs text-emerald-400 font-medium animate-in fade-in">
                Thank you! Peer endorsement recorded.
              </p>
            )}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              onClick={() => {
                playSound('meet-join');
                setMeetingPhase('waiting');
              }}
              className="w-full py-3 rounded-full bg-[#1a73e8] hover:bg-[#1b66c9] text-white font-medium text-xs transition-colors cursor-pointer"
            >
              Rejoin meeting
            </button>

            <button
              onClick={() => {
                onCompleteSession(session.id);
                onBack();
              }}
              className="w-full py-3 rounded-full bg-transparent hover:bg-[#3c4043] text-[#8ab4f8] font-medium text-xs border border-[#5f6368] transition-colors cursor-pointer"
            >
              Return to All Exchanges
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ========================================================================= */
  /* PHASE 3: ACTIVE GOOGLE MEET IN-CALL (BOTH 2 USERS ARE LOGGED IN!)         */
  /* ========================================================================= */
  return (
    <div className="relative h-screen w-screen bg-[#202124] text-white flex flex-col font-sans overflow-hidden select-none">
      {/* Floating Emoji Reactions Stream */}
      <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
        {reactions.map((r) => (
          <div
            key={r.id}
            style={{ left: `${r.left}%` }}
            className="absolute bottom-24 text-3xl sm:text-4xl animate-in fade-in slide-in-from-bottom-20 duration-1000 transition-all pointer-events-none"
          >
            {r.emoji}
          </div>
        ))}
      </div>

      {/* Main Center Video Area & Side Panel Container */}
      <div className="flex-1 flex overflow-hidden p-3 gap-3 relative">
        {/* Left/Center: Video Layout Stage */}
        <div className="flex-1 flex flex-col relative overflow-hidden">
          {/* Top Strip Indicator & Stage Mode Switcher */}
          <div className="absolute top-3 inset-x-3 z-30 flex items-center justify-between pointer-events-none gap-2">
            {/* Left: Active Topic & 2/2 Indicator */}
            <div className="flex items-center gap-2 pointer-events-auto">
              <div className="bg-[#202124]/85 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#3c4043] flex items-center gap-2 text-xs font-medium text-white shadow-lg">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="truncate max-w-[180px] sm:max-w-none">
                  {session.skillLearning} ↔ {session.skillSharing}
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                  {activeUsers.length >= 2 ? '2/2 Connected' : '1/2 In Room'}
                </span>
              </div>

              {isHandRaised && (
                <div className="bg-[#1a73e8] text-white px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-md animate-in slide-in-from-top-2">
                  <Hand className="w-3.5 h-3.5" />
                  <span>Hand raised</span>
                </div>
              )}
            </div>

            {/* Center / Right: Stage Mode Switcher (Video vs Pair Code vs Whiteboard) + Google Meet Connector */}
            <div className="pointer-events-auto bg-[#202124]/90 backdrop-blur-md p-1 rounded-full border border-[#3c4043] flex items-center gap-1 shadow-xl">
              {/* Official Google Meet Connection Button */}
              <div className="flex items-center gap-1 bg-[#1a73e8] text-white px-2.5 py-1 rounded-full text-xs font-bold shadow-xs">
                <a
                  href={currentGoogleMeetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    playSound('meet-join');
                  }}
                  className="flex items-center gap-1.5 cursor-pointer hover:underline text-white no-underline"
                  title="Launch official Google Meet call (meet.google.com)"
                >
                  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 48 48" fill="none">
                    <path d="M42 14L32 21.5V14C32 12.3431 30.6569 11 29 11H9C7.34315 11 6 12.3431 6 14V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V26.5L42 34V14Z" fill="#00AC47" />
                    <path d="M32 21.5L42 14V34L32 26.5V21.5Z" fill="#00832D" />
                    <path d="M29 11H9C7.34315 11 6 12.3431 6 14V24H32V14C32 12.3431 30.6569 11 29 11Z" fill="#EA4335" />
                    <path d="M32 24H6V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V24Z" fill="#2684FC" />
                  </svg>
                  <span>Join Google Meet</span>
                </a>
                <button
                  type="button"
                  onClick={() => setShowGoogleMeetHub(true)}
                  className="p-0.5 rounded-full hover:bg-white/20 transition-colors ml-0.5 cursor-pointer"
                  title="Google Meet Hub settings & popout"
                >
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              <button
                onClick={() => {
                  playSound('click');
                  setStageMode('video');
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  stageMode === 'video'
                    ? 'bg-[#1a73e8] text-white shadow-xs'
                    : 'text-[#9aa0a6] hover:text-white'
                }`}
                title="Standard Google Meet video gallery"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Video</span>
              </button>

              <button
                onClick={() => {
                  playSound('click');
                  setStageMode('pair-programming');
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  stageMode === 'pair-programming'
                    ? 'bg-[#1a73e8] text-white shadow-xs'
                    : 'text-[#9aa0a6] hover:text-white'
                }`}
                title="Pair Programming studio with test runner and dual cursors"
              >
                <Code className="w-3.5 h-3.5" />
                <span>Pair Code</span>
              </button>

              <button
                onClick={() => {
                  playSound('click');
                  setStageMode('whiteboard');
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  stageMode === 'whiteboard'
                    ? 'bg-[#1a73e8] text-white shadow-xs'
                    : 'text-[#9aa0a6] hover:text-white'
                }`}
                title="Collaborative whiteboard"
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>Whiteboard</span>
              </button>
            </div>
          </div>

          {/* Screen Share Stage OR Pair Programming OR Whiteboard OR Video Grid */}
          {isScreenSharing ? (
            <div className="flex-1 flex flex-col lg:flex-row gap-3 pt-12 overflow-hidden">
              {/* Main Presentation Screen */}
              <div className="flex-1 bg-[#131314] rounded-2xl border border-[#3c4043] overflow-hidden flex flex-col relative shadow-2xl">
                <div className="h-10 bg-[#202124] px-4 flex items-center justify-between border-b border-[#3c4043] text-xs">
                  <div className="flex items-center gap-2 text-[#e8eaed]">
                    <Monitor className="w-4 h-4 text-[#8ab4f8]" />
                    <span className="font-medium">You are presenting to everyone</span>
                  </div>
                  <button
                    onClick={handleToggleScreenShare}
                    className="text-[#ea4335] hover:underline font-semibold cursor-pointer"
                  >
                    Stop presenting
                  </button>
                </div>

                <div className="flex-1 relative bg-[#18191a] flex items-center justify-center p-4">
                  <video
                    ref={screenVideoRef}
                    autoPlay
                    playsInline
                    className="max-h-full max-w-full rounded-lg object-contain shadow-lg"
                  />
                  {(!screenVideoRef.current || !screenVideoRef.current.srcObject) && (
                    <div className="w-full h-full max-w-3xl bg-[#282a36] text-[#f8f8f2] rounded-xl p-5 font-mono text-xs flex flex-col shadow-2xl border border-[#44475a]">
                      <div className="flex items-center justify-between pb-3 border-b border-[#44475a] mb-3">
                        <span className="text-[#6272a4]">Live Shared Terminal</span>
                        <button
                          onClick={handleRunCode}
                          className="px-3 py-1 bg-[#50fa7b] hover:bg-[#40ea6b] text-[#282a36] rounded font-bold text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          <span>Run Code</span>
                        </button>
                      </div>
                      <textarea
                        value={codeContent}
                        onChange={(e) => setCodeContent(e.target.value)}
                        className="flex-1 w-full bg-transparent resize-none focus:outline-none text-[#f8f8f2] leading-relaxed"
                      />
                      {codeOutput && (
                        <div className="mt-3 p-3 bg-[#1e1f29] rounded border border-[#44475a] text-[#50fa7b]">
                          <pre className="font-mono text-xs whitespace-pre-wrap">{codeOutput}</pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Side Strip for 2 Participants */}
              <div className="w-full lg:w-64 flex lg:flex-col gap-3 shrink-0">
                {/* Peer Tile */}
                <div className="flex-1 lg:h-44 bg-[#303134] rounded-2xl overflow-hidden relative border border-[#3c4043]">
                  {remoteStream ? (
                    <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  ) : (
                    <img
                      src={partnerUser?.avatar || session.partnerAvatar}
                      alt={partnerUser?.name || session.partnerName}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-[11px] text-white flex items-center gap-1.5">
                    {remoteIsSpeaking && <Volume2 className="w-3 h-3 text-[#8ab4f8] animate-pulse" />}
                    <span>{partnerUser?.name || session.partnerName}</span>
                  </div>
                </div>

                {/* You Tile */}
                <div className="flex-1 lg:h-44 bg-[#303134] rounded-2xl overflow-hidden relative border border-[#3c4043]">
                  {isVideoOn ? (
                    <video
                      ref={localVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover transform -scale-x-100"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#202124]">
                      <div className="w-12 h-12 rounded-full bg-[#1a73e8] text-white flex items-center justify-center font-bold">
                        {currentUser.name.charAt(0)}
                      </div>
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-[11px] text-white flex items-center gap-1.5">
                    {!isMicOn && <MicOff className="w-3 h-3 text-[#ea4335]" />}
                    <span>You</span>
                  </div>
                </div>
              </div>
            </div>
          ) : stageMode === 'pair-programming' ? (
            /* PAIR PROGRAMMING STUDIO ON CENTRAL STAGE */
            <div className="flex-1 flex flex-col lg:flex-row gap-3 pt-12 overflow-hidden min-h-0 h-full w-full">
              <div className="flex-1 min-h-0 min-w-0 h-full flex flex-col overflow-hidden">
                <PairProgrammingStudio
                  partnerName={partnerUser?.name || session.partnerName}
                  partnerAvatar={partnerUser?.avatar || session.partnerAvatar}
                  currentUserName={currentUser.name}
                  currentUserAvatar={currentUser.avatar}
                  skillTopic={`${session.skillSharing} & ${session.skillLearning}`}
                  meetingUrl={currentGoogleMeetUrl}
                  onUpdateMeetUrl={handleUpdateGoogleMeetUrl}
                  onRunSuccess={() => handleSendReaction('🎉')}
                />
              </div>

              {/* Compact Video Ribbon - Fixed dimensions, responsive */}
              <div className="w-full h-24 lg:w-56 lg:h-full flex flex-row lg:flex-col gap-2 shrink-0">
                <div className="flex-1 h-full lg:h-36 bg-[#303134] rounded-2xl overflow-hidden relative border border-[#3c4043] shrink-0">
                  {remoteStream ? (
                    <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  ) : (
                    <img
                      src={partnerUser?.avatar || session.partnerAvatar}
                      alt={partnerUser?.name || session.partnerName}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute bottom-1.5 left-1.5 bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] text-white flex items-center gap-1 font-medium z-10">
                    {remoteIsSpeaking && <Volume2 className="w-3 h-3 text-[#8ab4f8] animate-pulse" />}
                    <span className="truncate max-w-[110px]">{partnerUser?.name || session.partnerName}</span>
                  </div>
                </div>

                <div className="flex-1 h-full lg:h-36 bg-[#303134] rounded-2xl overflow-hidden relative border border-[#3c4043] shrink-0">
                  {isVideoOn && mediaStream ? (
                    <video
                      ref={localVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover transform -scale-x-100"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#202124] p-1 text-center">
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-500 shadow-md mb-0.5"
                      />
                      <span className="text-[10px] font-bold text-white truncate max-w-[80px]">You</span>
                    </div>
                  )}
                  <div className="absolute bottom-1.5 left-1.5 bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] text-white flex items-center gap-1 font-medium z-10">
                    {!isMicOn && <MicOff className="w-3 h-3 text-[#ea4335]" />}
                    <span>You</span>
                  </div>
                </div>
              </div>
            </div>
          ) : stageMode === 'whiteboard' ? (
            /* COLLABORATIVE WHITEBOARD ON CENTRAL STAGE */
            <div className="flex-1 flex flex-col lg:flex-row gap-3 pt-12 overflow-hidden min-h-0 h-full w-full">
              <div className="flex-1 min-h-0 min-w-0 h-full flex flex-col overflow-hidden">
                <CollaborativeWhiteboard
                  partnerName={partnerUser?.name || session.partnerName}
                  partnerAvatar={partnerUser?.avatar || session.partnerAvatar}
                  currentUserName={currentUser.name}
                  currentUserAvatar={currentUser.avatar}
                  meetingUrl={currentGoogleMeetUrl}
                  onUpdateMeetUrl={handleUpdateGoogleMeetUrl}
                />
              </div>

              {/* Compact Video Ribbon - Fixed dimensions, responsive */}
              <div className="w-full h-24 lg:w-56 lg:h-full flex flex-row lg:flex-col gap-2 shrink-0">
                <div className="flex-1 h-full lg:h-36 bg-[#303134] rounded-2xl overflow-hidden relative border border-[#3c4043] shrink-0">
                  {remoteStream ? (
                    <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  ) : (
                    <img
                      src={partnerUser?.avatar || session.partnerAvatar}
                      alt={partnerUser?.name || session.partnerName}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute bottom-1.5 left-1.5 bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] text-white flex items-center gap-1 font-medium z-10">
                    {remoteIsSpeaking && <Volume2 className="w-3 h-3 text-[#8ab4f8] animate-pulse" />}
                    <span className="truncate max-w-[110px]">{partnerUser?.name || session.partnerName}</span>
                  </div>
                </div>

                <div className="flex-1 h-full lg:h-36 bg-[#303134] rounded-2xl overflow-hidden relative border border-[#3c4043] shrink-0">
                  {isVideoOn && mediaStream ? (
                    <video
                      ref={localVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover transform -scale-x-100"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#202124] p-1 text-center">
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-500 shadow-md mb-0.5"
                      />
                      <span className="text-[10px] font-bold text-white truncate max-w-[80px]">You</span>
                    </div>
                  )}
                  <div className="absolute bottom-1.5 left-1.5 bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] text-white flex items-center gap-1 font-medium z-10">
                    {!isMicOn && <MicOff className="w-3 h-3 text-[#ea4335]" />}
                    <span>You</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* STANDARD 2-USER GOOGLE MEET VIDEO GALLERY */
            <div
              className={`flex-1 grid ${
                layoutMode === 'spotlight' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
              } gap-3 pt-12 overflow-hidden`}
            >
              {/* Tile 1: Peer Participant */}
              <div
                className={`relative bg-[#303134] rounded-2xl overflow-hidden shadow-xl border flex items-center justify-center transition-all ${
                  remoteIsSpeaking
                    ? 'border-[#8ab4f8] ring-4 ring-[#8ab4f8]/30 shadow-blue-900/30'
                    : 'border-[#3c4043]'
                }`}
              >
                <div className="relative w-full h-full overflow-hidden flex items-center justify-center">
                  {remoteStream ? (
                    <video
                      ref={remoteVideoRef}
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : partnerUser ? (
                    <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#202124] p-4 text-center">
                      <img
                        src={partnerUser.avatar || session.partnerAvatar}
                        alt={partnerUser.name}
                        className="w-28 h-28 rounded-full object-cover shadow-2xl ring-4 ring-emerald-500/40"
                      />
                      <h4 className="text-sm font-bold text-white mt-3">{partnerUser.name}</h4>
                      <p className="text-xs text-[#9aa0a6]">{partnerUser.college || session.partnerCollege}</p>
                      <span className="text-[11px] font-semibold text-emerald-400 mt-1 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        Authenticated & Connected
                      </span>
                    </div>
                  ) : (
                    <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#202124] p-6 text-center space-y-3">
                      <div className="relative">
                        <img
                          src={partnerDetails.peerAvatar}
                          alt={partnerDetails.peerName}
                          className="w-24 h-24 rounded-full object-cover shadow-2xl ring-4 ring-emerald-500/30"
                        />
                        <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-amber-500 border-2 border-[#202124] flex items-center justify-center text-white text-[10px] font-bold">
                          •
                        </span>
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{partnerDetails.peerName}</h4>
                        <p className="text-xs text-[#9aa0a6]">{partnerDetails.peerCollege}</p>
                        <span className="text-[11px] text-amber-300 mt-1 inline-flex items-center gap-1 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                          Waiting for peer to open the room link
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleCopyPartnerInvite}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md flex items-center gap-1.5 cursor-pointer transition-transform active:scale-95"
                        >
                          {copiedInviteUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedInviteUrl ? 'Invite Link Copied' : 'Copy Invite Link'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {remoteIsSpeaking && (
                    <div className="absolute inset-0 border-4 border-[#8ab4f8]/60 pointer-events-none rounded-2xl animate-pulse" />
                  )}
                </div>

                {/* Participant Tag */}
                {showParticipantNames && (
                  <div className="absolute bottom-3 left-3 bg-[#202124]/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-white flex items-center gap-2 border border-[#3c4043] shadow-md">
                    {remoteIsSpeaking ? (
                      <div className="flex items-center gap-0.5">
                        <span className="w-1 h-3 bg-[#8ab4f8] rounded-full animate-bounce" />
                        <span className="w-1 h-4 bg-[#8ab4f8] rounded-full animate-bounce [animation-delay:0.1s]" />
                        <span className="w-1 h-2 bg-[#8ab4f8] rounded-full animate-bounce [animation-delay:0.2s]" />
                      </div>
                    ) : (
                      <Mic className="w-3.5 h-3.5 text-white/70" />
                    )}
                    <span>{partnerUser?.name || session.partnerName} (Connected)</span>
                  </div>
                )}

                {/* Peer Action Corner Controls */}
                <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-90 hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      playSound('click');
                      setIsRemotePinned((p) => !p);
                    }}
                    className={`p-2 rounded-full backdrop-blur-md cursor-pointer transition-colors ${
                      isRemotePinned ? 'bg-[#8ab4f8] text-[#202124]' : 'bg-black/40 hover:bg-black/70 text-white'
                    }`}
                    title={isRemotePinned ? 'Unpin participant' : 'Pin to screen'}
                  >
                    <Pin className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      playSound('click');
                      setLayoutMode((m) => (m === 'grid' ? 'spotlight' : 'grid'));
                    }}
                    className="p-2 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md cursor-pointer transition-colors"
                    title="Toggle Spotlight / Grid view"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Tile 2: You */}
              <div
                className={`relative bg-[#303134] rounded-2xl overflow-hidden shadow-xl border flex items-center justify-center transition-all ${
                  localIsSpeaking
                    ? 'border-[#8ab4f8] ring-4 ring-[#8ab4f8]/30 shadow-blue-900/30'
                    : 'border-[#3c4043]'
                }`}
              >
                {isVideoOn && mediaStream ? (
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover transform -scale-x-100 ${
                      virtualBg === 'blur'
                        ? 'blur-sm scale-105'
                        : virtualBg === 'cyber'
                        ? 'contrast-125 hue-rotate-15'
                        : virtualBg === 'library'
                        ? 'brightness-95 contrast-110'
                        : virtualBg === 'campus'
                        ? 'saturate-125'
                        : ''
                    } ${lowLightBoost ? 'brightness-110 contrast-105' : ''}`}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 p-4 text-center">
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-24 h-24 rounded-full object-cover shadow-2xl ring-4 ring-indigo-500/40"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-white">{currentUser.name} (You)</h4>
                      <p className="text-xs text-[#9aa0a6]">{currentUser.college || 'SREC Student'}</p>
                      <span className="text-[11px] font-semibold text-emerald-400 mt-1 inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        Connected to Meet Room
                      </span>
                    </div>
                  </div>
                )}

                {/* You Tag */}
                {showParticipantNames && (
                  <div className="absolute bottom-3 left-3 bg-[#202124]/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-white flex items-center gap-2 border border-[#3c4043] shadow-md">
                    {!isMicOn ? (
                      <MicOff className="w-3.5 h-3.5 text-[#ea4335]" />
                    ) : localIsSpeaking ? (
                      <div className="flex items-center gap-0.5">
                        <span className="w-1 h-3 bg-[#8ab4f8] rounded-full animate-bounce" />
                        <span className="w-1 h-4 bg-[#8ab4f8] rounded-full animate-bounce [animation-delay:0.1s]" />
                        <span className="w-1 h-2 bg-[#8ab4f8] rounded-full animate-bounce [animation-delay:0.2s]" />
                      </div>
                    ) : (
                      <Mic className="w-3.5 h-3.5 text-white/70" />
                    )}
                    <span>You ({currentUser.name})</span>
                  </div>
                )}

                {/* Background effect switcher */}
                <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-90 hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      const bgs: VirtualBackground[] = ['none', 'blur', 'library', 'cyber'];
                      const next = bgs[(bgs.indexOf(virtualBg) + 1) % bgs.length];
                      setVirtualBg(next);
                      playSound('click');
                    }}
                    className={`p-2 rounded-full backdrop-blur-md cursor-pointer transition-colors ${
                      virtualBg !== 'none' ? 'bg-[#8ab4f8] text-[#202124]' : 'bg-black/40 hover:bg-black/70 text-white'
                    }`}
                    title="Change background effect"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Live Captions Subtitle Overlay */}
          {isCaptionsOn && (
            <div className="absolute bottom-4 inset-x-8 z-30 pointer-events-none flex justify-center">
              <div className="bg-black/80 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-xs sm:text-sm text-[#e8eaed] text-center max-w-2xl shadow-2xl animate-in fade-in slide-in-from-bottom-2">
                {liveCaptions}
              </div>
            </div>
          )}
        </div>

        {/* Right Side Drawer / Panels */}
        {activePanel && (
          <div className="w-80 sm:w-96 bg-[#202124] rounded-2xl border border-[#3c4043] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-right-4 duration-200">
            {/* Panel Header */}
            <div className="h-14 px-5 border-b border-[#3c4043] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white capitalize">
                {activePanel === 'people'
                  ? `Participants (${activeUsers.length})`
                  : activePanel === 'chat'
                  ? 'In-call Messages'
                  : activePanel === 'activities'
                  ? 'Collaboration Space'
                  : activePanel === 'details'
                  ? 'Meeting Details'
                  : 'Settings'}
              </h3>
              <button
                onClick={() => setActivePanel(null)}
                className="p-1.5 rounded-full hover:bg-[#303134] text-[#9aa0a6] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Panel Body */}
            <div className="flex-1 overflow-y-auto p-4">
              {activePanel === 'people' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <span className="text-[11px] font-semibold text-[#8ab4f8] uppercase tracking-wider">
                      In the Meeting (2 of 2)
                    </span>

                    {/* Participant 1: Host */}
                    <div className="p-3 rounded-xl bg-[#303134] flex items-center justify-between border border-[#3c4043]">
                      <div className="flex items-center gap-3">
                        <img src={currentUser.avatar} alt={currentUser.name} className="w-9 h-9 rounded-full object-cover" />
                        <div>
                          <h4 className="text-xs font-semibold text-white">{currentUser.name} (You)</h4>
                          <p className="text-[10px] text-[#9aa0a6]">Meeting Host • {hostParticipant.rollNumber}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-emerald-400">
                        <Mic className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    {/* Participant 2: Partner */}
                    {!partnerUser ? (
                      <div className="p-3.5 rounded-xl bg-[#282a2e] border border-dashed border-[#5f6368] space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <img src={partnerDetails.peerAvatar} alt="" className="w-9 h-9 rounded-full object-cover opacity-80 ring-2 ring-amber-500/30" />
                            <div>
                              <h4 className="text-xs font-semibold text-white">{partnerDetails.peerName}</h4>
                              <p className="text-[10px] text-amber-300">Waiting to join via room link</p>
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyPartnerInvite}
                          className="w-full py-2 rounded-lg bg-[#303134] hover:bg-[#3c4043] text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                        >
                          {copiedInviteUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedInviteUrl ? 'Copied Room Link!' : 'Copy Room Link for Peer'}</span>
                        </button>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-[#303134] flex items-center justify-between border border-[#3c4043]">
                        <div className="flex items-center gap-3">
                          <img
                            src={partnerUser.avatar || session.partnerAvatar}
                            alt={partnerUser.name}
                            className="w-9 h-9 rounded-full object-cover"
                          />
                          <div>
                            <h4 className="text-xs font-semibold text-white">{partnerUser.name}</h4>
                            <p className="text-[10px] text-[#9aa0a6]">Peer Partner • {partnerUser.rollNumber || 'SREC'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-emerald-400 font-bold">● Active</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {partnerUser && (
                    <div className="pt-2 border-t border-[#3c4043]">
                      <button
                        onClick={handleDisconnectPartner}
                        className="w-full py-2 rounded-lg text-xs font-medium text-red-400 hover:bg-red-950/40 border border-red-500/30 transition-colors cursor-pointer"
                      >
                        Disconnect Peer Participant
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activePanel === 'chat' && (
                <div className="h-full flex flex-col justify-between">
                  {/* Messages Stream */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                    <div className="p-3 rounded-xl bg-[#303134] text-xs text-[#bdc1c6] space-y-1">
                      <span className="font-semibold text-white block">🔒 In-call Peer Chat</span>
                      <p className="text-[11px] text-[#9aa0a6]">
                        Messages sent here are delivered live to all participants in this room.
                      </p>
                    </div>

                    {chatMessages.length === 0 && (
                      <div className="text-center py-8 text-xs text-[#9aa0a6]">
                        No messages yet. Send a note to your peer!
                      </div>
                    )}

                    {chatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'} space-y-1`}
                      >
                        <div className="flex items-center gap-1.5 text-[11px] text-[#9aa0a6]">
                          <span className="font-medium text-white">{msg.sender}</span>
                          <span>·</span>
                          <span>{msg.time}</span>
                        </div>
                        <div
                          className={`max-w-[85%] p-3 rounded-2xl text-xs ${
                            msg.isMe
                              ? 'bg-[#1a73e8] text-white rounded-tr-none'
                              : 'bg-[#303134] text-[#e8eaed] rounded-tl-none border border-[#3c4043]'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Chat Input */}
                  {!allowChatMessages ? (
                    <div className="pt-3 border-t border-[#3c4043] p-2.5 rounded-xl bg-amber-950/20 border border-amber-500/30 text-amber-300 text-xs text-center font-medium">
                      In-call chat messaging is currently restricted by host controls.
                    </div>
                  ) : (
                    <form onSubmit={handleSendChat} className="pt-3 border-t border-[#3c4043] flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Send a message to everyone..."
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        className="flex-1 bg-[#303134] px-3.5 py-2.5 rounded-full text-xs text-white border border-[#3c4043] focus:border-[#1a73e8] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={!chatInput.trim()}
                        className="p-2.5 rounded-full bg-[#1a73e8] hover:bg-[#1b66c9] disabled:opacity-40 text-white cursor-pointer transition-colors shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  )}
                </div>
              )}

              {activePanel === 'activities' && (
                <div className="space-y-4">
                  {/* Activity Tabs */}
                  <div className="flex items-center gap-1 p-1 bg-[#1e1f22] rounded-xl border border-[#3c4043]">
                    <button
                      onClick={() => setActivityTab('whiteboard')}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        activityTab === 'whiteboard' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white'
                      }`}
                    >
                      Whiteboard
                    </button>
                    <button
                      onClick={() => setActivityTab('code')}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        activityTab === 'code' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white'
                      }`}
                    >
                      Code
                    </button>
                    <button
                      onClick={() => setActivityTab('goals')}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        activityTab === 'goals' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white'
                      }`}
                    >
                      Goals
                    </button>
                    <button
                      onClick={() => setActivityTab('notes')}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        activityTab === 'notes' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white'
                      }`}
                    >
                      Notes
                    </button>
                  </div>

                  {activityTab === 'whiteboard' && (
                    <div className="space-y-3">
                      <p className="text-xs text-[#9aa0a6]">
                        Shared collaborative canvas is available on the main stage. Click below to open whiteboard view:
                      </p>
                      <button
                        onClick={() => {
                          setStageMode('whiteboard');
                          setActivePanel(null);
                        }}
                        className="w-full py-2.5 rounded-xl bg-[#1a73e8] hover:bg-[#1b66c9] text-white font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
                      >
                        <PenTool className="w-4 h-4" />
                        <span>Open Collaborative Whiteboard</span>
                      </button>
                    </div>
                  )}

                  {activityTab === 'code' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-white">Live Code Sandbox</span>
                        <div className="flex items-center gap-2">
                          <select
                            value={codeLanguage}
                            onChange={(e) => setCodeLanguage(e.target.value)}
                            className="bg-[#1e1f22] text-xs text-white px-2 py-1 rounded border border-[#3c4043]"
                          >
                            <option value="python">Python</option>
                            <option value="javascript">JavaScript</option>
                            <option value="typescript">TypeScript</option>
                          </select>
                          <button
                            onClick={handleRunCode}
                            disabled={isRunningCode}
                            className="px-2.5 py-1 bg-[#50fa7b] hover:bg-[#40ea6b] text-[#131314] rounded font-bold text-xs flex items-center gap-1 cursor-pointer"
                          >
                            <Play className="w-3 h-3" />
                            <span>{isRunningCode ? 'Running...' : 'Run'}</span>
                          </button>
                        </div>
                      </div>
                      <textarea
                        value={codeContent}
                        onChange={(e) => setCodeContent(e.target.value)}
                        rows={8}
                        className="w-full p-3 bg-[#18191c] text-[#f8f8f2] font-mono text-xs rounded-xl border border-[#3c4043] focus:outline-none"
                      />
                      {codeOutput && (
                        <div className="p-3 bg-[#18191c] rounded-xl border border-[#3c4043] text-xs font-mono text-[#50fa7b] whitespace-pre-wrap max-h-36 overflow-y-auto">
                          {codeOutput}
                        </div>
                      )}
                      <button
                        onClick={() => {
                          setStageMode('pair-programming');
                          setActivePanel(null);
                        }}
                        className="w-full py-2 rounded-xl bg-transparent hover:bg-[#303134] text-[#8ab4f8] text-xs font-medium border border-[#5f6368] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Code className="w-3.5 h-3.5" />
                        <span>Expand Pair Programming Studio</span>
                      </button>
                    </div>
                  )}

                  {activityTab === 'goals' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-white">Mutual Session Goals</span>
                        <span className="text-emerald-400 font-bold">
                          {goals.filter((g) => g.completed).length}/{goals.length} Done
                        </span>
                      </div>
                      <div className="space-y-2">
                        {goals.map((goal) => (
                          <div
                            key={goal.id}
                            onClick={() => {
                              const updated = goals.map((g) =>
                                g.id === goal.id ? { ...g, completed: !g.completed } : g
                              );
                              setGoals(updated);
                              onUpdateSession({ ...session, goals: updated });
                            }}
                            className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${
                              goal.completed
                                ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                                : 'bg-[#303134] border-[#3c4043] text-[#e8eaed] hover:border-[#5f6368]'
                            }`}
                          >
                            <div
                              className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                goal.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-[#5f6368]'
                              }`}
                            >
                              {goal.completed && <Check className="w-3 h-3 stroke-3" />}
                            </div>
                            <span className={`text-xs ${goal.completed ? 'line-through opacity-75' : ''}`}>
                              {goal.text}
                            </span>
                          </div>
                        ))}
                      </div>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!newGoalInput.trim()) return;
                          const newGoal = {
                            id: `g_${Date.now()}`,
                            text: newGoalInput.trim(),
                            completed: false,
                          };
                          const updated = [...goals, newGoal];
                          setGoals(updated);
                          setNewGoalInput('');
                          onUpdateSession({ ...session, goals: updated });
                        }}
                        className="flex items-center gap-2 pt-2"
                      >
                        <input
                          type="text"
                          placeholder="Add new goal..."
                          value={newGoalInput}
                          onChange={(e) => setNewGoalInput(e.target.value)}
                          className="flex-1 bg-[#18191c] px-3 py-1.5 rounded-lg text-xs text-white border border-[#3c4043] focus:border-[#1a73e8] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-lg bg-[#1a73e8] text-white text-xs font-semibold cursor-pointer"
                        >
                          Add
                        </button>
                      </form>
                    </div>
                  )}

                  {activityTab === 'notes' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-white">Mutual Session Notes</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={handleDownloadNotes}
                            className="px-2.5 py-1 rounded bg-[#3c4043] hover:bg-[#4a4d52] text-xs font-semibold text-white cursor-pointer flex items-center gap-1 shadow-sm"
                            title="Download notes as TXT file"
                          >
                            <Download className="w-3 h-3" />
                            <span>Export</span>
                          </button>
                          <button
                            onClick={() => {
                              playSound('click');
                              onUpdateSession({ ...session, notes });
                            }}
                            className="text-[#8ab4f8] hover:underline font-semibold cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={10}
                        placeholder="Write key takeaways, pointers, resource links, and study tasks here..."
                        className="w-full p-3.5 rounded-xl bg-[#18191c] border border-[#3c4043] text-xs text-white leading-relaxed focus:border-[#1a73e8] focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}

              {activePanel === 'details' && (
                <div className="space-y-4 text-xs">
                  <div className="space-y-2">
                    <span className="text-[11px] font-semibold text-[#8ab4f8] uppercase tracking-wider">
                      Joining Information
                    </span>
                    <div className="p-3 bg-[#303134] rounded-xl border border-[#3c4043] space-y-2">
                      <span className="text-white font-mono">{getPartnerInviteUrl()}</span>
                      <button
                        onClick={handleCopyPartnerInvite}
                        className="w-full py-2 rounded-lg bg-[#3c4043] hover:bg-[#4a4d52] text-white font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {copiedInviteUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedInviteUrl ? 'Joining info copied' : 'Copy joining info'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#303134] border border-[#3c4043] space-y-2">
                    <span className="text-white font-semibold block">Meeting Encryption</span>
                    <p className="text-[#9aa0a6] text-[11px] leading-relaxed">
                      This peer exchange session is end-to-end encrypted across SREC campus networks.
                    </p>
                  </div>
                </div>
              )}

              {/* Settings Panel */}
              {activePanel === 'settings' && (
                <div className="space-y-4 text-xs">
                  {/* Settings Subtabs */}
                  <div className="flex items-center gap-1 bg-[#282a2e] p-1 rounded-xl border border-[#3c4043] overflow-x-auto">
                    {[
                      { id: 'audio', label: 'Audio', icon: Volume2 },
                      { id: 'video', label: 'Video', icon: Video },
                      { id: 'general', label: 'Display', icon: Layout },
                      { id: 'host', label: 'Host', icon: ShieldCheck },
                      { id: 'diagnostics', label: 'Network', icon: Activity },
                    ].map((tab) => {
                      const Icon = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => {
                            playSound('click');
                            setSettingsTab(tab.id as any);
                          }}
                          className={`flex-1 py-1.5 px-2 rounded-lg font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                            settingsTab === tab.id
                              ? 'bg-[#1a73e8] text-white shadow-xs'
                              : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Audio Settings */}
                  {settingsTab === 'audio' && (
                    <div className="space-y-4">
                      {/* Microphone Selector */}
                      <div className="p-3.5 bg-[#303134] rounded-xl border border-[#3c4043] space-y-2">
                        <label className="text-white font-semibold flex items-center gap-1.5">
                          <Mic className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Microphone Device</span>
                        </label>
                        <select
                          value={selectedMic}
                          onChange={(e) => {
                            playSound('click');
                            setSelectedMic(e.target.value);
                          }}
                          className="w-full bg-[#18191c] text-[#bdc1c6] text-xs p-2.5 rounded-lg border border-[#3c4043] focus:border-[#1a73e8] focus:outline-none cursor-pointer"
                        >
                          <option>Default - MacBook / Realtek Internal Microphone</option>
                          <option>Headset Microphone (Realtek High Definition)</option>
                          <option>USB Conference Mic (Jabra Speak 510)</option>
                        </select>

                        {/* Live Input Meter */}
                        <div className="pt-2 space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-[#9aa0a6]">
                            <span>Input level meter:</span>
                            <span className="text-emerald-400 font-mono">
                              {localIsSpeaking ? 'Active' : 'Listening'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 h-3 p-1 rounded bg-[#18191c]">
                            {[...Array(12)].map((_, i) => (
                              <div
                                key={i}
                                className={`flex-1 h-full rounded-xs transition-all ${
                                  (localIsSpeaking && i < 9) || i < 2
                                    ? 'bg-emerald-400 shadow-xs'
                                    : 'bg-[#303134]'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Speaker Selector & Test */}
                      <div className="p-3.5 bg-[#303134] rounded-xl border border-[#3c4043] space-y-2">
                        <label className="text-white font-semibold flex items-center gap-1.5">
                          <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Speaker / Audio Output</span>
                        </label>
                        <select
                          value={selectedSpeaker}
                          onChange={(e) => {
                            playSound('click');
                            setSelectedSpeaker(e.target.value);
                          }}
                          className="w-full bg-[#18191c] text-[#bdc1c6] text-xs p-2.5 rounded-lg border border-[#3c4043] focus:border-[#1a73e8] focus:outline-none cursor-pointer"
                        >
                          <option>Default - Internal System Speakers</option>
                          <option>Stereo Headphones (3.5mm Jack)</option>
                          <option>External Display Audio / HDMI</option>
                        </select>

                        <button
                          type="button"
                          onClick={handleTestSpeaker}
                          className="w-full py-2 rounded-lg bg-[#282a2e] hover:bg-[#3c4043] text-white font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors border border-[#3c4043]"
                        >
                          <Play className={`w-3.5 h-3.5 text-emerald-400 ${isSpeakerTesting ? 'animate-spin' : ''}`} />
                          <span>{isSpeakerTesting ? 'Playing Test Sound...' : 'Test Speakers'}</span>
                        </button>
                      </div>

                      {/* Audio Enhancement Toggles */}
                      <div className="p-3.5 bg-[#303134] rounded-xl border border-[#3c4043] space-y-3">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8ab4f8] block">
                          Audio Processing
                        </span>

                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-white font-medium block">Noise Cancellation</span>
                            <p className="text-[11px] text-[#9aa0a6]">Filters campus lab noise & keystrokes</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={noiseCancellation}
                            onChange={(e) => {
                              playSound('click');
                              setNoiseCancellation(e.target.checked);
                            }}
                            className="w-4 h-4 text-emerald-600 rounded bg-[#18191c] border-[#5f6368] cursor-pointer"
                          />
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#3c4043]">
                          <div>
                            <span className="text-white font-medium block">Echo Cancellation</span>
                            <p className="text-[11px] text-[#9aa0a6]">Suppresses audio loop from speakers</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={echoCancellation}
                            onChange={(e) => {
                              playSound('click');
                              setEchoCancellation(e.target.checked);
                            }}
                            className="w-4 h-4 text-emerald-600 rounded bg-[#18191c] border-[#5f6368] cursor-pointer"
                          />
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#3c4043]">
                          <div>
                            <span className="text-white font-medium block">Auto Gain Control</span>
                            <p className="text-[11px] text-[#9aa0a6]">Stabilizes microphone volume</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={autoGainControl}
                            onChange={(e) => {
                              playSound('click');
                              setAutoGainControl(e.target.checked);
                            }}
                            className="w-4 h-4 text-emerald-600 rounded bg-[#18191c] border-[#5f6368] cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Video Settings */}
                  {settingsTab === 'video' && (
                    <div className="space-y-4">
                      {/* Camera Selector */}
                      <div className="p-3.5 bg-[#303134] rounded-xl border border-[#3c4043] space-y-2">
                        <label className="text-white font-semibold flex items-center gap-1.5">
                          <Video className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Camera Device</span>
                        </label>
                        <select
                          value={selectedCamera}
                          onChange={(e) => {
                            playSound('click');
                            setSelectedCamera(e.target.value);
                          }}
                          className="w-full bg-[#18191c] text-[#bdc1c6] text-xs p-2.5 rounded-lg border border-[#3c4043] focus:border-[#1a73e8] focus:outline-none cursor-pointer"
                        >
                          <option>FaceTime HD / Integrated Webcam (1080p)</option>
                          <option>External USB HD Camera (720p)</option>
                          <option>OBS Virtual Camera</option>
                        </select>
                      </div>

                      {/* Video Resolution */}
                      <div className="p-3.5 bg-[#303134] rounded-xl border border-[#3c4043] space-y-3">
                        <div>
                          <label className="text-white font-semibold block mb-1.5">Send Resolution (Maximum)</label>
                          <select
                            value={sendResolution}
                            onChange={(e) => {
                              playSound('click');
                              setSendResolution(e.target.value as any);
                            }}
                            className="w-full bg-[#18191c] text-[#bdc1c6] text-xs p-2 rounded-lg border border-[#3c4043] focus:border-[#1a73e8] focus:outline-none cursor-pointer"
                          >
                            <option value="720p">High Definition (720p)</option>
                            <option value="1080p">Full HD (1080p)</option>
                            <option value="360p">Standard Definition (360p)</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-white font-semibold block mb-1.5">Receive Resolution (Maximum)</label>
                          <select
                            value={receiveResolution}
                            onChange={(e) => {
                              playSound('click');
                              setReceiveResolution(e.target.value as any);
                            }}
                            className="w-full bg-[#18191c] text-[#bdc1c6] text-xs p-2 rounded-lg border border-[#3c4043] focus:border-[#1a73e8] focus:outline-none cursor-pointer"
                          >
                            <option value="720p">High Definition (720p)</option>
                            <option value="1080p">Full HD (1080p)</option>
                            <option value="360p">Standard Definition (360p)</option>
                            <option value="audio-only">Audio Only (Data Saver)</option>
                          </select>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#3c4043]">
                          <div>
                            <span className="text-white font-medium block">Low-Light Video Boost</span>
                            <p className="text-[11px] text-[#9aa0a6]">Brightens video in darker study rooms</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={lowLightBoost}
                            onChange={(e) => {
                              playSound('click');
                              setLowLightBoost(e.target.checked);
                            }}
                            className="w-4 h-4 text-emerald-600 rounded bg-[#18191c] border-[#5f6368] cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Virtual Background & Visual Effects */}
                      <div className="p-3.5 bg-[#303134] rounded-xl border border-[#3c4043] space-y-2.5">
                        <label className="text-white font-semibold flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          <span>Virtual Background & Effects</span>
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { id: 'none', label: 'None' },
                            { id: 'blur', label: 'Blur BG' },
                            { id: 'library', label: 'SREC Library' },
                            { id: 'campus', label: 'Campus IT' },
                            { id: 'cyber', label: 'Cyber Glow' },
                          ].map((bg) => (
                            <button
                              key={bg.id}
                              type="button"
                              onClick={() => {
                                playSound('click');
                                setVirtualBg(bg.id as any);
                              }}
                              className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                                virtualBg === bg.id
                                  ? 'bg-[#1a73e8] text-white border-[#8ab4f8] shadow-md'
                                  : 'bg-[#282a2e] text-[#bdc1c6] border-[#3c4043] hover:bg-[#3c4043]'
                              }`}
                            >
                              {bg.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Display & Layout Settings */}
                  {settingsTab === 'general' && (
                    <div className="space-y-4">
                      {/* Meeting Layout Mode */}
                      <div className="p-3.5 bg-[#303134] rounded-xl border border-[#3c4043] space-y-2.5">
                        <label className="text-white font-semibold flex items-center gap-1.5">
                          <Layout className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Meeting Layout</span>
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: 'grid', label: 'Tiled Grid' },
                            { id: 'spotlight', label: 'Spotlight' },
                            { id: 'sidebar', label: 'Sidebar' },
                          ].map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => {
                                playSound('click');
                                setLayoutMode(m.id as any);
                              }}
                              className={`py-2 px-2 text-center rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                                layoutMode === m.id
                                  ? 'bg-[#1a73e8] text-white border-[#8ab4f8]'
                                  : 'bg-[#282a2e] text-[#bdc1c6] border-[#3c4043] hover:bg-[#3c4043]'
                              }`}
                            >
                              {m.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Display Overlays & Audio Alerts */}
                      <div className="p-3.5 bg-[#303134] rounded-xl border border-[#3c4043] space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-white font-medium block">Participant Names</span>
                            <p className="text-[11px] text-[#9aa0a6]">Show name tags on video stream</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={showParticipantNames}
                            onChange={(e) => {
                              playSound('click');
                              setShowParticipantNames(e.target.checked);
                            }}
                            className="w-4 h-4 text-emerald-600 rounded bg-[#18191c] border-[#5f6368] cursor-pointer"
                          />
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#3c4043]">
                          <div>
                            <span className="text-white font-medium block">Reaction Audio Sounds</span>
                            <p className="text-[11px] text-[#9aa0a6]">Play chime when emojis are sent</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={reactionSounds}
                            onChange={(e) => {
                              playSound('click');
                              setReactionSounds(e.target.checked);
                            }}
                            className="w-4 h-4 text-emerald-600 rounded bg-[#18191c] border-[#5f6368] cursor-pointer"
                          />
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#3c4043]">
                          <div>
                            <span className="text-white font-medium block">Join & Leave Chimes</span>
                            <p className="text-[11px] text-[#9aa0a6]">Alert chime when peer enters</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={joinLeaveChimes}
                            onChange={(e) => {
                              playSound('click');
                              setJoinLeaveChimes(e.target.checked);
                            }}
                            className="w-4 h-4 text-emerald-600 rounded bg-[#18191c] border-[#5f6368] cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Host Controls */}
                  {settingsTab === 'host' && (
                    <div className="space-y-4">
                      <div className="p-3.5 bg-[#303134] rounded-xl border border-[#3c4043] space-y-3">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8ab4f8] block">
                          Host Management Controls
                        </span>

                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-white font-medium block">Quick Access</span>
                            <p className="text-[11px] text-[#9aa0a6]">Peer can join without waiting for admission</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={quickAccess}
                            onChange={(e) => {
                              playSound('click');
                              setQuickAccess(e.target.checked);
                            }}
                            className="w-4 h-4 text-emerald-600 rounded bg-[#18191c] border-[#5f6368] cursor-pointer"
                          />
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#3c4043]">
                          <div>
                            <span className="text-white font-medium block">Share Their Screen</span>
                            <p className="text-[11px] text-[#9aa0a6]">Let participants present their screen</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={allowScreenShare}
                            onChange={(e) => {
                              playSound('click');
                              setAllowScreenShare(e.target.checked);
                            }}
                            className="w-4 h-4 text-emerald-600 rounded bg-[#18191c] border-[#5f6368] cursor-pointer"
                          />
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#3c4043]">
                          <div>
                            <span className="text-white font-medium block">Send Chat Messages</span>
                            <p className="text-[11px] text-[#9aa0a6]">Let participants send peer chat notes</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={allowChatMessages}
                            onChange={(e) => {
                              playSound('click');
                              setAllowChatMessages(e.target.checked);
                            }}
                            className="w-4 h-4 text-emerald-600 rounded bg-[#18191c] border-[#5f6368] cursor-pointer"
                          />
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#3c4043]">
                          <div>
                            <span className="text-white font-medium block">Turn on Microphone</span>
                            <p className="text-[11px] text-[#9aa0a6]">Let participants unmute themselves</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={allowUnmute}
                            onChange={(e) => {
                              playSound('click');
                              setAllowUnmute(e.target.checked);
                            }}
                            className="w-4 h-4 text-emerald-600 rounded bg-[#18191c] border-[#5f6368] cursor-pointer"
                          />
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#3c4043]">
                          <div>
                            <span className="text-white font-medium block">Turn on Video</span>
                            <p className="text-[11px] text-[#9aa0a6]">Let participants stream camera</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={allowVideo}
                            onChange={(e) => {
                              playSound('click');
                              setAllowVideo(e.target.checked);
                            }}
                            className="w-4 h-4 text-emerald-600 rounded bg-[#18191c] border-[#5f6368] cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Network Diagnostics */}
                  {settingsTab === 'diagnostics' && (
                    <div className="space-y-4">
                      <div className="p-3.5 bg-[#303134] rounded-xl border border-[#3c4043] space-y-2.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8ab4f8] flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Live WebRTC Metrics</span>
                        </span>

                        <div className="space-y-2 text-xs">
                          <div className="flex items-center justify-between p-2 rounded bg-[#18191c]">
                            <span className="text-[#9aa0a6]">Connection Status:</span>
                            <span className="text-emerald-400 font-bold flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                              Active P2P Mesh
                            </span>
                          </div>

                          <div className="flex items-center justify-between p-2 rounded bg-[#18191c]">
                            <span className="text-[#9aa0a6]">Round-Trip Latency:</span>
                            <span className="text-white font-mono font-bold">18 ms (Ultra Low)</span>
                          </div>

                          <div className="flex items-center justify-between p-2 rounded bg-[#18191c]">
                            <span className="text-[#9aa0a6]">Packet Loss:</span>
                            <span className="text-emerald-400 font-mono font-bold">0.0% (Lossless)</span>
                          </div>

                          <div className="flex items-center justify-between p-2 rounded bg-[#18191c]">
                            <span className="text-[#9aa0a6]">Bitrate (Send / Recv):</span>
                            <span className="text-white font-mono">2.8 Mbps / 3.4 Mbps</span>
                          </div>

                          <div className="flex items-center justify-between p-2 rounded bg-[#18191c]">
                            <span className="text-[#9aa0a6]">Audio Codec:</span>
                            <span className="text-[#bdc1c6] font-mono">Opus 48 kHz Stereo</span>
                          </div>

                          <div className="flex items-center justify-between p-2 rounded bg-[#18191c]">
                            <span className="text-[#9aa0a6]">Campus Edge Node:</span>
                            <span className="text-indigo-300 font-mono text-[11px]">SREC Block-2 GigE</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Control Bar */}
      <footer className="h-20 bg-[#202124] px-4 sm:px-6 flex items-center justify-between z-40 border-t border-[#3c4043] shrink-0">
        {/* Left: Meeting Code & Real Wall Clock */}
        <div className="flex items-center gap-3 text-xs">
          <span className="font-mono text-[#e8eaed] font-semibold hidden sm:inline">{meetingCode}</span>
          <span className="text-[#5f6368] hidden sm:inline">|</span>
          <span className="text-[#9aa0a6] font-mono">{liveClockTime}</span>
          <span className="text-[#5f6368] hidden sm:inline">|</span>
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold border border-emerald-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono">{formatCallTime(callDuration)}</span>
          </div>
        </div>

        {/* Center: Main Call Control Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Toggle Mic */}
          <button
            onClick={handleToggleMic}
            className={`p-3 rounded-full transition-colors cursor-pointer ${
              isMicOn
                ? 'bg-[#3c4043] hover:bg-[#4a4d52] text-white'
                : 'bg-[#ea4335] hover:bg-[#d93025] text-white'
            }`}
            title={isMicOn ? 'Turn off microphone' : 'Turn on microphone'}
          >
            {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>

          {/* Toggle Video */}
          <button
            onClick={handleToggleVideo}
            className={`p-3 rounded-full transition-colors cursor-pointer ${
              isVideoOn
                ? 'bg-[#3c4043] hover:bg-[#4a4d52] text-white'
                : 'bg-[#ea4335] hover:bg-[#d93025] text-white'
            }`}
            title={isVideoOn ? 'Turn off camera' : 'Turn on camera'}
          >
            {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>

          {/* Captions */}
          <button
            onClick={handleToggleCaptions}
            className={`p-3 rounded-full transition-colors cursor-pointer ${
              isCaptionsOn
                ? 'bg-[#8ab4f8] text-[#202124]'
                : 'bg-[#3c4043] hover:bg-[#4a4d52] text-white'
            }`}
            title={isCaptionsOn ? 'Turn off captions' : 'Turn on captions'}
          >
            <span className="text-xs font-bold">CC</span>
          </button>

          {/* Raise Hand */}
          <button
            onClick={handleToggleHand}
            className={`p-3 rounded-full transition-colors cursor-pointer ${
              isHandRaised
                ? 'bg-[#8ab4f8] text-[#202124]'
                : 'bg-[#3c4043] hover:bg-[#4a4d52] text-white'
            }`}
            title={isHandRaised ? 'Lower hand' : 'Raise hand'}
          >
            <Hand className="w-5 h-5" />
          </button>

          {/* Emoji Reactions Menu Trigger */}
          <div className="relative">
            <button
              onClick={() => setShowReactionMenu((p) => !p)}
              className={`p-3 rounded-full transition-colors cursor-pointer ${
                showReactionMenu
                  ? 'bg-[#8ab4f8] text-[#202124]'
                  : 'bg-[#3c4043] hover:bg-[#4a4d52] text-white'
              }`}
              title="Send a reaction"
            >
              <Smile className="w-5 h-5" />
            </button>

            {/* Reactions Popover */}
            {showReactionMenu && (
              <div className="absolute bottom-14 left-1/2 -translate-x-1/2 bg-[#303134] p-2 rounded-full border border-[#3c4043] shadow-2xl flex items-center gap-1.5 animate-in fade-in slide-in-from-bottom-2 z-50">
                {['💖', '👍', '🎉', '👏', '😂', '😮', '🔥'].map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleSendReaction(emoji)}
                    className="p-1.5 hover:scale-130 transition-transform text-lg cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Screen Share */}
          <button
            onClick={handleToggleScreenShare}
            className={`p-3 rounded-full transition-colors cursor-pointer hidden sm:flex ${
              isScreenSharing
                ? 'bg-[#8ab4f8] text-[#202124]'
                : 'bg-[#3c4043] hover:bg-[#4a4d52] text-white'
            }`}
            title={isScreenSharing ? 'Stop presenting' : 'Present now'}
          >
            <MonitorUp className="w-5 h-5" />
          </button>

          <div className="h-6 w-px bg-[#3c4043] mx-0.5 hidden sm:block" />

          {/* Google Meet Direct Launch Button */}
          <a
            href={currentGoogleMeetUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              playSound('meet-join');
            }}
            className="p-3 rounded-full bg-[#1a73e8] hover:bg-[#1b66c9] text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-md active:scale-95 no-underline"
            title="Launch official Google Meet call in real new tab (meet.google.com)"
          >
            {/* Multi-Color Google Meet SVG Icon */}
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 48 48" fill="none">
              <path d="M42 14L32 21.5V14C32 12.3431 30.6569 11 29 11H9C7.34315 11 6 12.3431 6 14V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V26.5L42 34V14Z" fill="#00AC47" />
              <path d="M32 21.5L42 14V34L32 26.5V21.5Z" fill="#00832D" />
              <path d="M29 11H9C7.34315 11 6 12.3431 6 14V24H32V14C32 12.3431 30.6569 11 29 11Z" fill="#EA4335" />
              <path d="M32 24H6V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V24Z" fill="#2684FC" />
            </svg>
            <span className="text-xs font-bold hidden lg:inline">Join Google Meet</span>
          </a>

          {/* Pair Code Studio */}
          <button
            onClick={() => {
              playSound('click');
              setStageMode((prev) => (prev === 'pair-programming' ? 'video' : 'pair-programming'));
            }}
            className={`p-3 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
              stageMode === 'pair-programming'
                ? 'bg-[#1a73e8] text-white shadow-lg ring-2 ring-indigo-400'
                : 'bg-[#3c4043] hover:bg-[#4a4d52] text-white'
            }`}
            title={stageMode === 'pair-programming' ? 'Return to video grid' : 'Open Pair Programming Studio'}
          >
            <Code className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-bold hidden md:inline">Pair Code</span>
          </button>

          {/* Whiteboard */}
          <button
            onClick={() => {
              playSound('click');
              setStageMode((prev) => (prev === 'whiteboard' ? 'video' : 'whiteboard'));
            }}
            className={`p-3 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
              stageMode === 'whiteboard'
                ? 'bg-[#1a73e8] text-white shadow-lg ring-2 ring-indigo-400'
                : 'bg-[#3c4043] hover:bg-[#4a4d52] text-white'
            }`}
            title={stageMode === 'whiteboard' ? 'Return to video grid' : 'Open Collaborative Whiteboard'}
          >
            <PenTool className="w-5 h-5 text-amber-400" />
            <span className="text-xs font-bold hidden md:inline">Whiteboard</span>
          </button>

          {/* Leave Call */}
          <button
            onClick={handleLeaveMeeting}
            className="p-3 px-5 rounded-full bg-[#ea4335] hover:bg-[#d93025] text-white transition-colors cursor-pointer flex items-center gap-2 shadow-md active:scale-95"
            title="Leave call"
          >
            <PhoneOff className="w-5 h-5" />
            <span className="text-xs font-bold hidden md:inline">Leave</span>
          </button>
        </div>

        {/* Right: Drawer Panel Toggles */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Details */}
          <button
            onClick={() => setActivePanel((p) => (p === 'details' ? null : 'details'))}
            className={`p-2.5 rounded-full cursor-pointer transition-colors ${
              activePanel === 'details' ? 'bg-[#8ab4f8] text-[#202124]' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Meeting details"
          >
            <Info className="w-5 h-5" />
          </button>

          {/* People */}
          <button
            onClick={() => setActivePanel((p) => (p === 'people' ? null : 'people'))}
            className={`p-2.5 rounded-full cursor-pointer transition-colors relative ${
              activePanel === 'people' ? 'bg-[#8ab4f8] text-[#202124]' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="People (2)"
          >
            <Users className="w-5 h-5" />
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#1a73e8] text-white text-[10px] rounded-full flex items-center justify-center font-bold">
              {activeUsers.length}
            </span>
          </button>

          {/* Chat */}
          <button
            onClick={() => {
              setActivePanel((p) => (p === 'chat' ? null : 'chat'));
              setUnreadChatCount(0);
            }}
            className={`p-2.5 rounded-full cursor-pointer transition-colors relative ${
              activePanel === 'chat' ? 'bg-[#8ab4f8] text-[#202124]' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="In-call chat"
          >
            <MessageSquare className="w-5 h-5" />
            {unreadChatCount > 0 && activePanel !== 'chat' && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-emerald-500 text-slate-950 text-[10px] rounded-full flex items-center justify-center font-bold animate-pulse">
                {unreadChatCount}
              </span>
            )}
          </button>

          {/* Activities */}
          <button
            onClick={() => setActivePanel((p) => (p === 'activities' ? null : 'activities'))}
            className={`p-2.5 rounded-full cursor-pointer transition-colors ${
              activePanel === 'activities' ? 'bg-[#8ab4f8] text-[#202124]' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Activities & collaboration"
          >
            <Layers className="w-5 h-5" />
          </button>

          {/* Settings */}
          <button
            onClick={() => setActivePanel((p) => (p === 'settings' ? null : 'settings'))}
            className={`p-2.5 rounded-full cursor-pointer transition-colors ${
              activePanel === 'settings' ? 'bg-[#8ab4f8] text-[#202124]' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Meeting settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </footer>

      {/* Google Meet Official Connection Hub Modal */}
      <GoogleMeetConnectorModal
        isOpen={showGoogleMeetHub}
        onClose={() => setShowGoogleMeetHub(false)}
        currentMeetUrl={currentGoogleMeetUrl}
        onUpdateMeetUrl={handleUpdateGoogleMeetUrl}
        partnerName={partnerUser?.name || session.partnerName}
        partnerAvatar={partnerUser?.avatar || session.partnerAvatar}
        skillTopic={`${session.skillSharing} ↔ ${session.skillLearning}`}
      />
    </div>
  );
};
