import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  PenTool,
  Eraser,
  Square,
  Circle as CircleIcon,
  ArrowUpRight,
  Type,
  StickyNote,
  Trash2,
  Download,
  RotateCcw,
  RotateCw,
  Sparkles,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Grid,
  Minus,
  Diamond,
  Star,
  Flame,
  MousePointer,
  Check,
  Copy,
  Plus,
  Triangle,
  Database,
  Cloud,
  Hexagon,
  Stamp,
  Upload,
  FileJson,
  Video,
  ExternalLink,
  Laptop,
  HelpCircle,
  Bug,
  ThumbsUp,
  Lightbulb,
  AlertTriangle,
  Move,
  Palette,
  Crosshair,
  Sliders,
} from 'lucide-react';
import { playSound } from '../../utils/audioEffects';
import { RoomBroadcast } from '../../utils/realtimeCollab';
import { GoogleMeetConnectorModal } from '../GoogleMeetConnectorModal';

export interface StickyNoteItem {
  id: string;
  text: string;
  color: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  author?: string;
  badge?: string;
}

export interface CanvasStamp {
  id: string;
  type: 'lgtm' | 'bug' | 'question' | 'idea' | 'star' | 'critical';
  x: number;
  y: number;
  author: string;
}

interface CollaborativeWhiteboardProps {
  partnerName: string;
  partnerAvatar: string;
  currentUserName: string;
  currentUserAvatar?: string;
  meetingUrl?: string;
  onUpdateMeetUrl?: (newUrl: string) => void;
}

export type WhiteboardTool =
  | 'pen'
  | 'highlighter'
  | 'eraser'
  | 'laser'
  | 'rect'
  | 'roundedRect'
  | 'circle'
  | 'triangle'
  | 'cylinder'
  | 'cloud'
  | 'diamond'
  | 'hexagon'
  | 'arrow'
  | 'line'
  | 'text'
  | 'stamp';

export type FillMode = 'outline' | 'semi' | 'solid';
export type GridType = 'blank' | 'dots' | 'graph' | 'blackboard' | 'isometric';
export type StampType = 'lgtm' | 'bug' | 'question' | 'idea' | 'star' | 'critical';

const STICKY_COLORS = [
  { name: 'Sunny Gold', hex: '#fef08a', text: '#854d0e', border: '#fde047' },
  { name: 'Mint Fresh', hex: '#bbf7d0', text: '#166534', border: '#86efac' },
  { name: 'Sky Blue', hex: '#bae6fd', text: '#075985', border: '#7dd3fc' },
  { name: 'Pastel Coral', hex: '#fecdd3', text: '#9f1239', border: '#fda4af' },
  { name: 'Soft Lavender', hex: '#e9d5ff', text: '#6b21a8', border: '#d8b4fe' },
];

const PALETTE_COLORS = [
  '#1a73e8', // Google Blue
  '#0d9488', // Teal
  '#16a34a', // Emerald
  '#eab308', // Amber
  '#ea4335', // Google Red
  '#9333ea', // Purple
  '#ec4899', // Pink
  '#ffffff', // White (Chalk)
  '#1e293b', // Slate Dark
];

export const CollaborativeWhiteboard: React.FC<CollaborativeWhiteboardProps> = ({
  partnerName,
  partnerAvatar,
  currentUserName,
  currentUserAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  meetingUrl = 'https://meet.google.com/new',
  onUpdateMeetUrl,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const laserCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Tools & Styling
  const [tool, setTool] = useState<WhiteboardTool>('pen');
  const [color, setColor] = useState<string>('#1a73e8');
  const [strokeWidth, setStrokeWidth] = useState<number>(3);
  const [fillMode, setFillMode] = useState<FillMode>('semi');
  const [gridType, setGridType] = useState<GridType>('dots');
  const [snapToGrid, setSnapToGrid] = useState<boolean>(false);
  const [showRuler, setShowRuler] = useState<boolean>(false);
  const [activeStamp, setActiveStamp] = useState<StampType>('idea');

  // Drawing state
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const snapshotRef = useRef<ImageData | null>(null);

  // Laser Pointer State
  const laserTrailRef = useRef<{ x: number; y: number; time: number }[]>([]);
  const laserAnimationRef = useRef<number | null>(null);

  // Text Tool Inline Input
  const [textInputPos, setTextInputPos] = useState<{ x: number; y: number } | null>(null);
  const [textInputValue, setTextInputValue] = useState<string>('');
  const [fontSize, setFontSize] = useState<number>(18);

  // History for Undo & Redo
  const [undoStack, setUndoStack] = useState<ImageData[]>([]);
  const [redoStack, setRedoStack] = useState<ImageData[]>([]);

  // Stamps on canvas
  const [stamps, setStamps] = useState<CanvasStamp[]>([]);

  // Sticky Notes
  const [stickyNotes, setStickyNotes] = useState<StickyNoteItem[]>([
    {
      id: 'sn_1',
      text: '📌 System Architecture:\nKeep API Gateway stateless. Cache session tokens in Redis.',
      color: '#fef08a',
      x: 35,
      y: 40,
      author: partnerName,
      badge: 'Architecture',
    },
    {
      id: 'sn_2',
      text: '💡 Time Complexity:\nBinary Search achieves O(log N) runtime on sorted arrays.',
      color: '#bbf7d0',
      x: 35,
      y: 200,
      author: currentUserName,
      badge: 'Algorithm',
    },
  ]);
  const [activeStickyColor, setActiveStickyColor] = useState<string>('#fef08a');
  const [draggedNoteId, setDraggedNoteId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Real-time broadcast channel across tabs
  const broadcastRef = useRef<RoomBroadcast | null>(null);
  const [peerCursor, setPeerCursor] = useState<{ x: number; y: number; active: boolean; name: string } | null>(null);

  // Google Meet modal
  const [showMeetModal, setShowMeetModal] = useState<boolean>(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState<boolean>(false);

  // Hidden file input for board import
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageUploadRef = useRef<HTMLInputElement | null>(null);

  // 1. Initialize Real-Time Synchronization Channel
  useEffect(() => {
    const channel = new RoomBroadcast('srec_whiteboard_sync');
    broadcastRef.current = channel;

    const unsubscribe = channel.subscribe((msg: any) => {
      if (!msg) return;

      if (msg.type === 'DRAW_PATH') {
        renderPeerPath(msg.payload);
      } else if (msg.type === 'PEER_CURSOR') {
        setPeerCursor({
          x: msg.payload.x,
          y: msg.payload.y,
          active: true,
          name: msg.payload.name || partnerName,
        });
      } else if (msg.type === 'ADD_STICKY') {
        setStickyNotes((prev) => {
          if (prev.some((n) => n.id === msg.payload.id)) return prev;
          return [...prev, msg.payload];
        });
      } else if (msg.type === 'UPDATE_STICKY') {
        setStickyNotes((prev) =>
          prev.map((n) => (n.id === msg.payload.id ? { ...n, ...msg.payload } : n))
        );
      } else if (msg.type === 'DELETE_STICKY') {
        setStickyNotes((prev) => prev.filter((n) => n.id !== msg.payload.id));
      } else if (msg.type === 'ADD_STAMP') {
        setStamps((prev) => [...prev, msg.payload]);
      } else if (msg.type === 'CLEAR_CANVAS') {
        executeClearCanvas(false);
      }
    });

    return () => {
      unsubscribe();
      channel.destroy();
    };
  }, [partnerName]);

  // 2. Set Canvas Size & Retina Scaling
  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const laserCanvas = laserCanvasRef.current;
    const container = containerRef.current;
    if (!canvas || !laserCanvas || !container) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    laserCanvas.width = rect.width * dpr;
    laserCanvas.height = rect.height * dpr;
    laserCanvas.style.width = `${rect.width}px`;
    laserCanvas.style.height = `${rect.height}px`;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Save initial blank snapshot for undo
      saveUndoState();
    }

    const laserCtx = laserCanvas.getContext('2d');
    if (laserCtx) {
      laserCtx.scale(dpr, dpr);
    }
  }, []);

  useEffect(() => {
    initCanvas();
    window.addEventListener('resize', initCanvas);
    return () => window.removeEventListener('resize', initCanvas);
  }, [initCanvas]);

  // Snap to 20px grid if enabled
  const applySnap = (val: number) => {
    if (!snapToGrid) return val;
    return Math.round(val / 20) * 20;
  };

  // 3. Save History State
  const saveUndoState = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    try {
      const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
      setUndoStack((prev) => [...prev.slice(-25), snap]);
      setRedoStack([]); // Clear redo on new action
    } catch (e) {
      // ignore
    }
  };

  const handleUndo = () => {
    if (undoStack.length <= 1) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    playSound('click');
    const current = undoStack[undoStack.length - 1];
    const previous = undoStack[undoStack.length - 2];

    setRedoStack((prev) => [...prev, current]);
    setUndoStack((prev) => prev.slice(0, -1));

    ctx.putImageData(previous, 0, 0);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    playSound('click');
    const next = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [...prev, next]);
    setRedoStack((prev) => prev.slice(0, -1));

    ctx.putImageData(next, 0, 0);
  };

  // 4. Coordinates relative to canvas
  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;
    return {
      x: applySnap(rawX),
      y: applySnap(rawY),
    };
  };

  // 5. Laser Pointer Animation Loop
  const renderLaser = () => {
    const laserCanvas = laserCanvasRef.current;
    if (!laserCanvas) return;
    const ctx = laserCanvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, laserCanvas.width / dpr, laserCanvas.height / dpr);

    const now = performance.now();
    // Keep points within last 800ms
    laserTrailRef.current = laserTrailRef.current.filter((p) => now - p.time < 800);

    const points = laserTrailRef.current;
    if (points.length > 1) {
      for (let i = 0; i < points.length - 1; i++) {
        const p1 = points[i];
        const p2 = points[i + 1];
        const age = now - p2.time;
        const opacity = Math.max(0, 1 - age / 800);

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = `rgba(239, 68, 68, ${opacity * 0.9})`;
        ctx.lineWidth = 4 * opacity;
        ctx.lineCap = 'round';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 12;
        ctx.stroke();
      }

      // Glowing tip
      const tip = points[points.length - 1];
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#ff7b72';
      ctx.shadowBlur = 18;
      ctx.fill();
    }

    if (laserTrailRef.current.length > 0) {
      laserAnimationRef.current = requestAnimationFrame(renderLaser);
    } else {
      laserAnimationRef.current = null;
    }
  };

  // 6. Shape Drawing Helpers
  const drawShape = (
    ctx: CanvasRenderingContext2D,
    toolType: WhiteboardTool,
    startX: number,
    startY: number,
    currX: number,
    currY: number
  ) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = strokeWidth;

    // Apply Fill Mode
    if (fillMode === 'solid') {
      ctx.fillStyle = color;
    } else if (fillMode === 'semi') {
      ctx.fillStyle = `${color}33`; // 20% alpha
    } else {
      ctx.fillStyle = 'transparent';
    }

    ctx.beginPath();

    switch (toolType) {
      case 'rect': {
        const width = currX - startX;
        const height = currY - startY;
        if (fillMode !== 'outline') ctx.fillRect(startX, startY, width, height);
        ctx.strokeRect(startX, startY, width, height);
        break;
      }

      case 'roundedRect': {
        const width = currX - startX;
        const height = currY - startY;
        const r = Math.min(16, Math.abs(width) / 4, Math.abs(height) / 4);
        ctx.roundRect(startX, startY, width, height, r);
        if (fillMode !== 'outline') ctx.fill();
        ctx.stroke();
        break;
      }

      case 'circle': {
        const radiusX = Math.abs(currX - startX) / 2;
        const radiusY = Math.abs(currY - startY) / 2;
        const centerX = Math.min(startX, currX) + radiusX;
        const centerY = Math.min(startY, currY) + radiusY;
        ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
        if (fillMode !== 'outline') ctx.fill();
        ctx.stroke();
        break;
      }

      case 'triangle': {
        ctx.moveTo(startX + (currX - startX) / 2, startY);
        ctx.lineTo(currX, currY);
        ctx.lineTo(startX, currY);
        ctx.closePath();
        if (fillMode !== 'outline') ctx.fill();
        ctx.stroke();
        break;
      }

      case 'cylinder': {
        // Database cylinder: top ellipse, body lines, bottom curve
        const width = Math.abs(currX - startX);
        const height = Math.abs(currY - startY);
        const x = Math.min(startX, currX);
        const y = Math.min(startY, currY);
        const ry = Math.min(18, height / 5);

        // Top ellipse
        ctx.beginPath();
        ctx.ellipse(x + width / 2, y + ry, width / 2, ry, 0, 0, Math.PI * 2);
        if (fillMode !== 'outline') ctx.fill();
        ctx.stroke();

        // Body
        ctx.beginPath();
        ctx.moveTo(x, y + ry);
        ctx.lineTo(x, y + height - ry);
        ctx.ellipse(x + width / 2, y + height - ry, width / 2, ry, 0, 0, Math.PI);
        ctx.lineTo(x + width, y + ry);
        if (fillMode !== 'outline') ctx.fill();
        ctx.stroke();
        break;
      }

      case 'cloud': {
        // Cloud shape for microservice/network
        const x = Math.min(startX, currX);
        const y = Math.min(startY, currY);
        const w = Math.abs(currX - startX);
        const h = Math.abs(currY - startY);

        ctx.moveTo(x + w * 0.2, y + h * 0.7);
        ctx.bezierCurveTo(x, y + h * 0.7, x, y + h * 0.4, x + w * 0.2, y + h * 0.35);
        ctx.bezierCurveTo(x + w * 0.15, y, x + w * 0.5, y, x + w * 0.5, y + h * 0.25);
        ctx.bezierCurveTo(x + w * 0.65, y * 0.9, x + w * 0.9, y + h * 0.15, x + w * 0.85, y + h * 0.4);
        ctx.bezierCurveTo(x + w, y + h * 0.45, x + w, y + h * 0.75, x + w * 0.8, y + h * 0.8);
        ctx.bezierCurveTo(x + w * 0.7, y + h, x + w * 0.3, y + h, x + w * 0.2, y + h * 0.7);
        ctx.closePath();
        if (fillMode !== 'outline') ctx.fill();
        ctx.stroke();
        break;
      }

      case 'diamond': {
        const midX = startX + (currX - startX) / 2;
        const midY = startY + (currY - startY) / 2;
        ctx.moveTo(midX, startY);
        ctx.lineTo(currX, midY);
        ctx.lineTo(midX, currY);
        ctx.lineTo(startX, midY);
        ctx.closePath();
        if (fillMode !== 'outline') ctx.fill();
        ctx.stroke();
        break;
      }

      case 'hexagon': {
        const x = Math.min(startX, currX);
        const y = Math.min(startY, currY);
        const w = Math.abs(currX - startX);
        const h = Math.abs(currY - startY);
        const offset = w * 0.25;

        ctx.moveTo(x + offset, y);
        ctx.lineTo(x + w - offset, y);
        ctx.lineTo(x + w, y + h / 2);
        ctx.lineTo(x + w - offset, y + h);
        ctx.lineTo(x + offset, y + h);
        ctx.lineTo(x, y + h / 2);
        ctx.closePath();
        if (fillMode !== 'outline') ctx.fill();
        ctx.stroke();
        break;
      }

      case 'line': {
        ctx.moveTo(startX, startY);
        ctx.lineTo(currX, currY);
        ctx.stroke();
        break;
      }

      case 'arrow': {
        const headLength = 16;
        const dx = currX - startX;
        const dy = currY - startY;
        const angle = Math.atan2(dy, dx);

        ctx.moveTo(startX, startY);
        ctx.lineTo(currX, currY);
        ctx.stroke();

        // Arrow head
        ctx.beginPath();
        ctx.moveTo(currX, currY);
        ctx.lineTo(
          currX - headLength * Math.cos(angle - Math.PI / 6),
          currY - headLength * Math.sin(angle - Math.PI / 6)
        );
        ctx.moveTo(currX, currY);
        ctx.lineTo(
          currX - headLength * Math.cos(angle + Math.PI / 6),
          currY - headLength * Math.sin(angle + Math.PI / 6)
        );
        ctx.stroke();
        break;
      }
    }
  };

  // 7. Mouse Event Handlers for Drawing
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCoordinates(e);
    setIsDrawing(true);
    setStartPos(coords);

    // Broadcast cursor position
    broadcastRef.current?.send({
      type: 'PEER_CURSOR',
      payload: { x: coords.x, y: coords.y, name: currentUserName },
    });

    // Handle Stamp Placement
    if (tool === 'stamp') {
      const newStamp: CanvasStamp = {
        id: `stamp_${Date.now()}`,
        type: activeStamp,
        x: coords.x,
        y: coords.y,
        author: currentUserName,
      };
      setStamps((prev) => [...prev, newStamp]);
      broadcastRef.current?.send({ type: 'ADD_STAMP', payload: newStamp });
      playSound('reaction');
      setIsDrawing(false);
      return;
    }

    // Handle Text tool inline positioning
    if (tool === 'text') {
      setTextInputPos(coords);
      setTextInputValue('');
      setIsDrawing(false);
      return;
    }

    // Handle Laser Pointer
    if (tool === 'laser') {
      laserTrailRef.current.push({ x: coords.x, y: coords.y, time: performance.now() });
      if (!laserAnimationRef.current) {
        laserAnimationRef.current = requestAnimationFrame(renderLaser);
      }
      return;
    }

    // Standard drawing tools: take snapshot for live shape preview
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    try {
      snapshotRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
    } catch (e) {
      // ignore
    }

    if (tool === 'pen' || tool === 'highlighter' || tool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCoordinates(e);

    // Broadcast cursor to partner
    broadcastRef.current?.send({
      type: 'PEER_CURSOR',
      payload: { x: coords.x, y: coords.y, name: currentUserName },
    });

    if (tool === 'laser') {
      laserTrailRef.current.push({ x: coords.x, y: coords.y, time: performance.now() });
      if (!laserAnimationRef.current) {
        laserAnimationRef.current = requestAnimationFrame(renderLaser);
      }
      return;
    }

    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (tool === 'pen') {
      ctx.strokeStyle = color;
      ctx.lineWidth = strokeWidth;
      ctx.globalAlpha = 1.0;
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
    } else if (tool === 'highlighter') {
      ctx.strokeStyle = color;
      ctx.lineWidth = strokeWidth * 3.5;
      ctx.globalAlpha = 0.3;
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
      ctx.globalAlpha = 1.0;
    } else if (tool === 'eraser') {
      ctx.strokeStyle = gridType === 'blackboard' ? '#18191c' : '#ffffff';
      ctx.lineWidth = strokeWidth * 5;
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
    } else {
      // Restore snapshot to preview geometric shape
      if (snapshotRef.current) {
        ctx.putImageData(snapshotRef.current, 0, 0);
      }
      drawShape(ctx, tool, startPos.x, startPos.y, coords.x, coords.y);
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing && tool !== 'laser') return;
    setIsDrawing(false);

    if (tool === 'laser') return;

    const coords = getCoordinates(e);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (
          tool === 'rect' ||
          tool === 'roundedRect' ||
          tool === 'circle' ||
          tool === 'triangle' ||
          tool === 'cylinder' ||
          tool === 'cloud' ||
          tool === 'diamond' ||
          tool === 'hexagon' ||
          tool === 'arrow' ||
          tool === 'line'
        ) {
          if (snapshotRef.current) {
            ctx.putImageData(snapshotRef.current, 0, 0);
          }
          drawShape(ctx, tool, startPos.x, startPos.y, coords.x, coords.y);
        }
      }
    }

    saveUndoState();
    playSound('click');
  };

  // 8. Text Input Submitter
  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInputPos || !textInputValue.trim()) {
      setTextInputPos(null);
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.font = `600 ${fontSize}px 'Google Sans', sans-serif`;
      ctx.fillStyle = color;
      ctx.fillText(textInputValue, textInputPos.x, textInputPos.y);
      saveUndoState();
      playSound('click');
    }

    setTextInputPos(null);
    setTextInputValue('');
  };

  // 9. Peer drawing path renderer
  const renderPeerPath = (payload: any) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !payload) return;

    ctx.save();
    ctx.strokeStyle = payload.color || '#16a34a';
    ctx.lineWidth = payload.width || 3;
    ctx.beginPath();
    ctx.moveTo(payload.x1, payload.y1);
    ctx.lineTo(payload.x2, payload.y2);
    ctx.stroke();
    ctx.restore();
  };

  // 10. Sticky Notes Operations
  const handleAddStickyNote = () => {
    playSound('click');
    const newNote: StickyNoteItem = {
      id: `sn_${Date.now()}`,
      text: 'New thought or architecture note...',
      color: activeStickyColor,
      x: 60 + Math.random() * 80,
      y: 60 + Math.random() * 80,
      author: currentUserName,
      badge: 'Note',
    };
    setStickyNotes((prev) => [...prev, newNote]);
    broadcastRef.current?.send({ type: 'ADD_STICKY', payload: newNote });
  };

  const handleUpdateStickyText = (id: string, text: string) => {
    setStickyNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, text } : n))
    );
    broadcastRef.current?.send({ type: 'UPDATE_STICKY', payload: { id, text } });
  };

  const handleDeleteSticky = (id: string) => {
    playSound('click');
    setStickyNotes((prev) => prev.filter((n) => n.id !== id));
    broadcastRef.current?.send({ type: 'DELETE_STICKY', payload: { id } });
  };

  const handleDuplicateSticky = (note: StickyNoteItem) => {
    playSound('click');
    const dup: StickyNoteItem = {
      ...note,
      id: `sn_${Date.now()}`,
      x: note.x + 30,
      y: note.y + 30,
    };
    setStickyNotes((prev) => [...prev, dup]);
    broadcastRef.current?.send({ type: 'ADD_STICKY', payload: dup });
  };

  // Sticky Note Dragging
  const handleStickyMouseDown = (e: React.MouseEvent, note: StickyNoteItem) => {
    e.stopPropagation();
    setDraggedNoteId(note.id);
    setDragOffset({
      x: e.clientX - note.x,
      y: e.clientY - note.y,
    });
  };

  const handleContainerMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!draggedNoteId) return;
    const newX = Math.max(10, e.clientX - dragOffset.x);
    const newY = Math.max(10, e.clientY - dragOffset.y);

    setStickyNotes((prev) =>
      prev.map((n) => (n.id === draggedNoteId ? { ...n, x: newX, y: newY } : n))
    );
  };

  const handleContainerMouseUp = () => {
    if (draggedNoteId) {
      const note = stickyNotes.find((n) => n.id === draggedNoteId);
      if (note) {
        broadcastRef.current?.send({
          type: 'UPDATE_STICKY',
          payload: { id: note.id, x: note.x, y: note.y },
        });
      }
      setDraggedNoteId(null);
    }
  };

  // 11. Clear Canvas
  const executeClearCanvas = (broadcast: boolean = true) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStamps([]);
    saveUndoState();
    playSound('click');

    if (broadcast) {
      broadcastRef.current?.send({ type: 'CLEAR_CANVAS' });
    }
    setClearConfirmOpen(false);
  };

  // 12. Export to PNG Image
  const handleExportPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    playSound('success');

    // Create a temporary composited canvas with background grid
    const compCanvas = document.createElement('canvas');
    compCanvas.width = canvas.width;
    compCanvas.height = canvas.height;
    const compCtx = compCanvas.getContext('2d');
    if (!compCtx) return;

    // Fill background
    compCtx.fillStyle = gridType === 'blackboard' ? '#18191c' : '#ffffff';
    compCtx.fillRect(0, 0, compCanvas.width, compCanvas.height);

    // Draw main canvas
    compCtx.drawImage(canvas, 0, 0);

    const link = document.createElement('a');
    link.download = `SREC-SkillSwap-Whiteboard-${Date.now()}.png`;
    link.href = compCanvas.toDataURL('image/png');
    link.click();
  };

  // 13. Export & Import Board JSON
  const handleExportJSON = () => {
    playSound('click');
    const boardData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      gridType,
      stickyNotes,
      stamps,
    };
    const blob = new Blob([JSON.stringify(boardData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whiteboard-srec-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.gridType) setGridType(data.gridType);
        if (data.stickyNotes) setStickyNotes(data.stickyNotes);
        if (data.stamps) setStamps(data.stamps);
        playSound('success');
      } catch (err) {
        // ignore invalid json
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // 14. Insert Architectural Templates onto Canvas
  const loadTemplate = (templateName: string) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    playSound('success');
    saveUndoState();

    const primaryColor = gridType === 'blackboard' ? '#8ab4f8' : '#1a73e8';
    const accentColor = gridType === 'blackboard' ? '#34a853' : '#16a34a';
    const textColor = gridType === 'blackboard' ? '#e8eaed' : '#1f2937';

    if (templateName === 'microservices') {
      // 1. Client Browser Box
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 3;
      ctx.fillStyle = `${primaryColor}15`;
      ctx.roundRect(50, 100, 140, 80, 12);
      ctx.fill();
      ctx.stroke();
      ctx.font = 'bold 13px sans-serif';
      ctx.fillStyle = textColor;
      ctx.fillText('Client Web / Mobile', 60, 145);

      // Arrow -> API Gateway
      ctx.beginPath();
      ctx.moveTo(190, 140);
      ctx.lineTo(270, 140);
      ctx.stroke();

      // 2. API Gateway
      ctx.strokeStyle = '#f59e0b';
      ctx.fillStyle = '#f59e0b15';
      ctx.roundRect(270, 70, 140, 140, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.fillText('API Gateway', 295, 130);
      ctx.font = '11px sans-serif';
      ctx.fillText('(Auth / Rate Limit)', 285, 150);

      // 3. Microservices (Auth, Core, Payments)
      const services = ['Auth Service', 'Core Exchange API', 'Payment & Badges'];
      services.forEach((svc, idx) => {
        const yPos = 50 + idx * 80;
        ctx.strokeStyle = accentColor;
        ctx.fillStyle = `${accentColor}15`;
        ctx.roundRect(470, yPos, 150, 60, 10);
        ctx.fill();
        ctx.stroke();

        ctx.font = 'bold 12px sans-serif';
        ctx.fillStyle = textColor;
        ctx.fillText(svc, 485, yPos + 35);

        // Arrow from gateway
        ctx.beginPath();
        ctx.moveTo(410, 140);
        ctx.lineTo(470, yPos + 30);
        ctx.stroke();

        // Arrow to Database
        ctx.beginPath();
        ctx.moveTo(620, yPos + 30);
        ctx.lineTo(690, 140);
        ctx.stroke();
      });

      // 4. PostgreSQL Database Cylinder
      ctx.strokeStyle = '#9333ea';
      ctx.fillStyle = '#9333ea15';
      drawShape(ctx, 'cylinder', 690, 80, 810, 200);
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = textColor;
      ctx.fillText('PostgreSQL DB', 705, 150);
    } else if (templateName === 'bst') {
      // Binary Search Tree
      const nodes = [
        { label: '50 (Root)', x: 400, y: 80 },
        { label: '30', x: 280, y: 170 },
        { label: '70', x: 520, y: 170 },
        { label: '20', x: 220, y: 260 },
        { label: '40', x: 340, y: 260 },
        { label: '60', x: 460, y: 260 },
        { label: '80', x: 580, y: 260 },
      ];

      // Draw edges
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 2.5;

      const edges = [
        [0, 1], [0, 2],
        [1, 3], [1, 4],
        [2, 5], [2, 6],
      ];

      edges.forEach(([from, to]) => {
        ctx.beginPath();
        ctx.moveTo(nodes[from].x, nodes[from].y);
        ctx.lineTo(nodes[to].x, nodes[to].y);
        ctx.stroke();
      });

      // Draw nodes
      nodes.forEach((n) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, 26, 0, Math.PI * 2);
        ctx.fillStyle = gridType === 'blackboard' ? '#202124' : '#ffffff';
        ctx.fill();
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.font = 'bold 12px sans-serif';
        ctx.fillStyle = textColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(n.label, n.x, n.y);
      });
      ctx.textAlign = 'start';
      ctx.textBaseline = 'alphabetic';
    } else if (templateName === 'two_pointer') {
      // Two-pointer trace
      const arr = [2, 5, 8, 12, 19, 24, 31];
      const boxSize = 55;
      const startX = 120;
      const startY = 160;

      arr.forEach((val, i) => {
        const x = startX + i * boxSize;
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 2.5;
        ctx.fillStyle = `${primaryColor}10`;
        ctx.fillRect(x, startY, boxSize, boxSize);
        ctx.strokeRect(x, startY, boxSize, boxSize);

        ctx.font = 'bold 16px monospace';
        ctx.fillStyle = textColor;
        ctx.fillText(String(val), x + 18, startY + 34);

        ctx.font = '10px sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`[${i}]`, x + 20, startY + 50);
      });

      // Left Pointer
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(startX + 27, startY - 40);
      ctx.lineTo(startX + 27, startY - 8);
      ctx.stroke();
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#16a34a';
      ctx.fillText('left = 0', startX + 10, startY - 48);

      // Right Pointer
      const rx = startX + (arr.length - 1) * boxSize + 27;
      ctx.strokeStyle = '#ea4335';
      ctx.beginPath();
      ctx.moveTo(rx, startY - 40);
      ctx.lineTo(rx, startY - 8);
      ctx.stroke();
      ctx.fillStyle = '#ea4335';
      ctx.fillText('right = 6', rx - 20, startY - 48);
    } else if (templateName === 'kanban') {
      // Agile Kanban 3-Column board
      const cols = ['📋 BACKLOG / TO-DO', '⚡ IN PROGRESS (PAIRING)', '✅ TESTED & COMPLETED'];
      const colWidth = 220;
      const startX = 50;
      const startY = 60;

      cols.forEach((colTitle, idx) => {
        const x = startX + idx * (colWidth + 20);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.fillStyle = `${primaryColor}08`;
        ctx.roundRect(x, startY, colWidth, 340, 14);
        ctx.fill();
        ctx.stroke();

        ctx.font = 'bold 12px sans-serif';
        ctx.fillStyle = textColor;
        ctx.fillText(colTitle, x + 16, startY + 30);
      });
    }

    saveUndoState();
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleContainerMouseMove}
      onMouseUp={handleContainerMouseUp}
      className="flex-1 flex flex-col w-full h-full min-h-0 min-w-0 bg-[#18191c] rounded-2xl overflow-hidden border border-[#3c4043] relative select-none"
    >
      {/* 1. TOP HEADER: Tool presets, Grid selector, Google Meet Quick Launch */}
      <div className="h-14 bg-[#202124] border-b border-[#3c4043] px-3 sm:px-4 flex items-center justify-between gap-2 shrink-0 z-20">
        {/* Left: Brand & Meeting Connection */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
            <PenTool className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white tracking-wide">
                Collaborative Jamboard Canvas
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live Sync Active</span>
              </span>
            </div>
            <p className="text-[11px] text-[#9aa0a6]">
              Real-time multi-tool sketching with {partnerName}
            </p>
          </div>
        </div>

        {/* Center: Google Meet Quick Connect Call Button */}
        <div className="hidden md:flex items-center gap-2 bg-[#2d2f34] px-3 py-1.5 rounded-full border border-[#5f6368]/40 shadow-xs">
          {/* Multi-Color Google Meet SVG Icon */}
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" fill="none">
            <path d="M42 14L32 21.5V14C32 12.3431 30.6569 11 29 11H9C7.34315 11 6 12.3431 6 14V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V26.5L42 34V14Z" fill="#00AC47" />
            <path d="M32 21.5L42 14V34L32 26.5V21.5Z" fill="#00832D" />
            <path d="M29 11H9C7.34315 11 6 12.3431 6 14V24H32V14C32 12.3431 30.6569 11 29 11Z" fill="#EA4335" />
            <path d="M32 24H6V34C6 35.6569 7.34315 37 9 37H29C30.6569 37 32 35.6569 32 34V24Z" fill="#2684FC" />
          </svg>
          <span className="text-[11px] font-mono text-[#8ab4f8] max-w-[170px] truncate">
            {meetingUrl.replace('https://', '')}
          </span>
          <a
            href={meetingUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              playSound('meet-join');
            }}
            className="px-2.5 py-0.5 rounded-full bg-[#1a73e8] hover:bg-[#1b66c9] text-white text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1 no-underline"
            title="Connect via official Google Meet call"
          >
            <ExternalLink className="w-3 h-3" />
            <span>Open Meet</span>
          </a>
          <button
            type="button"
            onClick={() => setShowMeetModal(true)}
            className="p-1 rounded-full text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Meeting settings and custom URL"
          >
            <Sliders className="w-3 h-3" />
          </button>
        </div>

        {/* Right: Template Presets & Export Actions */}
        <div className="flex items-center gap-1.5">
          {/* Template Dropdown */}
          <div className="relative group">
            <button
              className="px-2.5 py-1.5 rounded-xl bg-[#303134] hover:bg-[#3c4043] text-[#e8eaed] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Insert Architecture & CS Diagrams"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Templates</span>
            </button>
            <div className="absolute right-0 top-full mt-1 w-56 bg-[#202124] border border-[#3c4043] rounded-xl p-1.5 shadow-xl hidden group-hover:block z-50 text-xs">
              <button
                onClick={() => loadTemplate('microservices')}
                className="w-full text-left px-3 py-2 rounded-lg text-[#e8eaed] hover:bg-[#303134] transition-colors cursor-pointer"
              >
                ☁️ Microservices & API Gateway
              </button>
              <button
                onClick={() => loadTemplate('bst')}
                className="w-full text-left px-3 py-2 rounded-lg text-[#e8eaed] hover:bg-[#303134] transition-colors cursor-pointer"
              >
                🌲 Binary Search Tree Trace
              </button>
              <button
                onClick={() => loadTemplate('two_pointer')}
                className="w-full text-left px-3 py-2 rounded-lg text-[#e8eaed] hover:bg-[#303134] transition-colors cursor-pointer"
              >
                👉 Two-Pointer Array Trace
              </button>
              <button
                onClick={() => loadTemplate('kanban')}
                className="w-full text-left px-3 py-2 rounded-lg text-[#e8eaed] hover:bg-[#303134] transition-colors cursor-pointer"
              >
                📋 Agile Kanban Board
              </button>
            </div>
          </div>

          {/* Grid Background Selector */}
          <div className="flex items-center bg-[#303134] rounded-xl p-0.5 border border-[#3c4043]">
            {(['dots', 'graph', 'blank', 'blackboard'] as GridType[]).map((gt) => (
              <button
                key={gt}
                onClick={() => {
                  playSound('click');
                  setGridType(gt);
                }}
                className={`px-2 py-1 rounded-lg text-[10px] font-semibold capitalize transition-colors cursor-pointer ${
                  gridType === gt ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white'
                }`}
              >
                {gt}
              </button>
            ))}
          </div>

          {/* Snap to Grid Toggle */}
          <button
            onClick={() => setSnapToGrid(!snapToGrid)}
            className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
              snapToGrid
                ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500/40'
                : 'bg-[#303134] text-[#9aa0a6] hover:text-white border-[#3c4043]'
            }`}
            title={snapToGrid ? 'Snap to Grid: ON' : 'Snap to Grid: OFF'}
          >
            <Crosshair className="w-3.5 h-3.5" />
          </button>

          {/* Undo / Redo */}
          <div className="flex items-center gap-1 border-l border-[#3c4043] pl-1.5">
            <button
              onClick={handleUndo}
              disabled={undoStack.length <= 1}
              className="p-1.5 rounded-lg bg-[#303134] hover:bg-[#3c4043] disabled:opacity-30 text-[#e8eaed] transition-colors cursor-pointer"
              title="Undo (Ctrl+Z)"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              className="p-1.5 rounded-lg bg-[#303134] hover:bg-[#3c4043] disabled:opacity-30 text-[#e8eaed] transition-colors cursor-pointer"
              title="Redo (Ctrl+Y)"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Export PNG */}
          <button
            onClick={handleExportPNG}
            className="p-1.5 rounded-xl bg-[#303134] hover:bg-[#3c4043] text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
            title="Download Canvas Image (PNG)"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          {/* Clear Board */}
          <button
            onClick={() => setClearConfirmOpen(true)}
            className="p-1.5 rounded-xl bg-[#303134] hover:bg-rose-900/40 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
            title="Clear Entire Canvas"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. SUB-TOOLBAR: Shape Tool Selection, Colors, Fill Mode, Stamps */}
      <div className="bg-[#202124]/90 backdrop-blur-md border-b border-[#3c4043] px-3 py-2 flex flex-wrap items-center justify-between gap-2 z-20 text-xs">
        {/* Drawing Tools */}
        <div className="flex items-center gap-1 overflow-x-auto py-0.5">
          <button
            onClick={() => {
              setTool('pen');
              playSound('click');
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              tool === 'pen' ? 'bg-[#1a73e8] text-white shadow-xs' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Freehand Pen"
          >
            <PenTool className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setTool('highlighter');
              playSound('click');
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              tool === 'highlighter' ? 'bg-[#1a73e8] text-white shadow-xs' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Highlighter"
          >
            <Flame className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setTool('eraser');
              playSound('click');
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              tool === 'eraser' ? 'bg-[#1a73e8] text-white shadow-xs' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Eraser"
          >
            <Eraser className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setTool('laser');
              playSound('click');
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              tool === 'laser' ? 'bg-rose-600 text-white shadow-xs animate-pulse' : 'text-rose-400 hover:text-rose-300 hover:bg-[#303134]'
            }`}
            title="Glowing Laser Pointer for Live Presentations"
          >
            <Crosshair className="w-4 h-4" />
          </button>

          <div className="w-px h-5 bg-[#3c4043] mx-1" />

          {/* Geometric Shapes */}
          <button
            onClick={() => {
              setTool('rect');
              playSound('click');
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              tool === 'rect' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Rectangle"
          >
            <Square className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setTool('roundedRect');
              playSound('click');
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              tool === 'roundedRect' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Rounded Container"
          >
            <Layers className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setTool('circle');
              playSound('click');
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              tool === 'circle' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Circle / Ellipse"
          >
            <CircleIcon className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setTool('triangle');
              playSound('click');
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              tool === 'triangle' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Triangle / Delta"
          >
            <Triangle className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setTool('cylinder');
              playSound('click');
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              tool === 'cylinder' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Database Cylinder Storage Node"
          >
            <Database className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setTool('cloud');
              playSound('click');
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              tool === 'cloud' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Cloud Gateway / AWS"
          >
            <Cloud className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setTool('diamond');
              playSound('click');
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              tool === 'diamond' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Decision Diamond"
          >
            <Diamond className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setTool('arrow');
              playSound('click');
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              tool === 'arrow' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Directional Arrow"
          >
            <ArrowUpRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setTool('line');
              playSound('click');
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              tool === 'line' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Straight Line"
          >
            <Minus className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setTool('text');
              playSound('click');
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              tool === 'text' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
            }`}
            title="Text Labeling"
          >
            <Type className="w-4 h-4" />
          </button>

          <div className="w-px h-5 bg-[#3c4043] mx-1" />

          {/* Stamp Badges Tool */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                setTool('stamp');
                playSound('click');
              }}
              className={`p-2 rounded-xl transition-all cursor-pointer ${
                tool === 'stamp' ? 'bg-amber-600 text-white' : 'text-[#9aa0a6] hover:text-white hover:bg-[#303134]'
              }`}
              title="Review Stamp Badges (LGTM, Bug, Question)"
            >
              <Stamp className="w-4 h-4" />
            </button>

            {tool === 'stamp' && (
              <div className="flex items-center gap-1 bg-[#18191c] p-1 rounded-xl border border-[#3c4043]">
                <button
                  onClick={() => setActiveStamp('idea')}
                  className={`p-1 rounded ${activeStamp === 'idea' ? 'bg-[#303134] text-amber-300' : 'text-[#9aa0a6]'}`}
                  title="Idea 💡"
                >
                  💡
                </button>
                <button
                  onClick={() => setActiveStamp('lgtm')}
                  className={`p-1 rounded ${activeStamp === 'lgtm' ? 'bg-[#303134] text-emerald-300' : 'text-[#9aa0a6]'}`}
                  title="LGTM 👍"
                >
                  👍
                </button>
                <button
                  onClick={() => setActiveStamp('bug')}
                  className={`p-1 rounded ${activeStamp === 'bug' ? 'bg-[#303134] text-rose-300' : 'text-[#9aa0a6]'}`}
                  title="Bug 🐛"
                >
                  🐛
                </button>
                <button
                  onClick={() => setActiveStamp('question')}
                  className={`p-1 rounded ${activeStamp === 'question' ? 'bg-[#303134] text-sky-300' : 'text-[#9aa0a6]'}`}
                  title="Question ❓"
                >
                  ❓
                </button>
                <button
                  onClick={() => setActiveStamp('star')}
                  className={`p-1 rounded ${activeStamp === 'star' ? 'bg-[#303134] text-amber-300' : 'text-[#9aa0a6]'}`}
                  title="Star ⭐"
                >
                  ⭐
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Color Palette, Stroke Width, and Fill Mode */}
        <div className="flex items-center gap-2">
          {/* Fill Mode */}
          <div className="flex items-center bg-[#303134] p-0.5 rounded-lg border border-[#3c4043]">
            <button
              onClick={() => setFillMode('outline')}
              className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer ${
                fillMode === 'outline' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6]'
              }`}
              title="Border only"
            >
              Border
            </button>
            <button
              onClick={() => setFillMode('semi')}
              className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer ${
                fillMode === 'semi' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6]'
              }`}
              title="20% translucent tint"
            >
              Tint
            </button>
            <button
              onClick={() => setFillMode('solid')}
              className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer ${
                fillMode === 'solid' ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6]'
              }`}
              title="Solid filled color"
            >
              Solid
            </button>
          </div>

          {/* Stroke Width */}
          <div className="flex items-center gap-1 bg-[#303134] px-2 py-1 rounded-lg border border-[#3c4043]">
            <span className="text-[10px] text-[#9aa0a6]">Width:</span>
            {[2, 4, 7].map((w) => (
              <button
                key={w}
                onClick={() => setStrokeWidth(w)}
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all cursor-pointer ${
                  strokeWidth === w ? 'bg-[#1a73e8] text-white' : 'text-[#9aa0a6] hover:text-white'
                }`}
              >
                {w}
              </button>
            ))}
          </div>

          {/* Color Dots */}
          <div className="flex items-center gap-1.5 bg-[#303134] px-2 py-1 rounded-xl border border-[#3c4043]">
            {PALETTE_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                style={{ backgroundColor: c }}
                className={`w-4 h-4 rounded-full transition-transform cursor-pointer ${
                  color === c ? 'scale-125 ring-2 ring-white ring-offset-1 ring-offset-[#303134]' : 'hover:scale-110'
                }`}
                title={c}
              />
            ))}
          </div>

          {/* Add Sticky Note Button */}
          <button
            onClick={handleAddStickyNote}
            className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
          >
            <StickyNote className="w-3.5 h-3.5" />
            <span>+ Sticky Note</span>
          </button>
        </div>
      </div>

      {/* 3. MAIN CANVAS VIEWPORT */}
      <div
        className={`flex-1 relative overflow-hidden ${
          gridType === 'blackboard'
            ? 'bg-[#18191c]'
            : gridType === 'dots'
            ? 'bg-[#1e1f22] bg-[radial-gradient(#3c4043_1px,transparent_1px)] [background-size:20px_20px]'
            : gridType === 'graph'
            ? 'bg-[#1e1f22] bg-[linear-gradient(to_right,#2a2b2e_1px,transparent_1px),linear-gradient(to_bottom,#2a2b2e_1px,transparent_1px)] [background-size:24px_24px]'
            : 'bg-[#1e1f22]'
        }`}
      >
        {/* Drawing Canvas */}
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className={`absolute inset-0 z-0 ${
            tool === 'eraser'
              ? 'cursor-cell'
              : tool === 'laser'
              ? 'cursor-none'
              : tool === 'text'
              ? 'cursor-text'
              : 'cursor-crosshair'
          }`}
        />

        {/* Laser Canvas Overlay */}
        <canvas
          ref={laserCanvasRef}
          className="absolute inset-0 pointer-events-none z-10"
        />

        {/* Inline Text Input overlay */}
        {textInputPos && (
          <form
            onSubmit={handleTextSubmit}
            style={{ left: textInputPos.x, top: textInputPos.y }}
            className="absolute z-30 animate-in zoom-in-95 duration-100"
          >
            <input
              type="text"
              value={textInputValue}
              onChange={(e) => setTextInputValue(e.target.value)}
              placeholder="Type label and hit Enter..."
              autoFocus
              onBlur={handleTextSubmit}
              style={{ color }}
              className="bg-[#202124]/90 border border-[#1a73e8] px-2.5 py-1.5 rounded-lg text-sm font-semibold shadow-xl focus:outline-none min-w-[200px]"
            />
          </form>
        )}

        {/* Peer Cursor Marker */}
        {peerCursor && peerCursor.active && (
          <div
            style={{
              left: peerCursor.x,
              top: peerCursor.y,
              transform: 'translate(-4px, -4px)',
            }}
            className="absolute pointer-events-none z-30 transition-all duration-75 flex items-center gap-1.5"
          >
            <MousePointer className="w-5 h-5 text-emerald-400 fill-emerald-400 drop-shadow-md" />
            <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg whitespace-nowrap">
              {peerCursor.name}
            </span>
          </div>
        )}

        {/* Canvas Review Stamps */}
        {stamps.map((st) => (
          <div
            key={st.id}
            style={{ left: st.x - 14, top: st.y - 14 }}
            className="absolute z-20 pointer-events-none animate-in zoom-in-50 duration-150 flex items-center justify-center"
          >
            <div className="w-8 h-8 rounded-full bg-[#202124] border border-[#5f6368] shadow-lg flex items-center justify-center text-sm ring-2 ring-amber-400/40">
              {st.type === 'idea' && '💡'}
              {st.type === 'lgtm' && '👍'}
              {st.type === 'bug' && '🐛'}
              {st.type === 'question' && '❓'}
              {st.type === 'star' && '⭐'}
              {st.type === 'critical' && '⚠️'}
            </div>
          </div>
        ))}

        {/* Sticky Notes Overlay */}
        {stickyNotes.map((note) => (
          <div
            key={note.id}
            style={{
              left: note.x,
              top: note.y,
              backgroundColor: note.color,
            }}
            onMouseDown={(e) => handleStickyMouseDown(e, note)}
            className="absolute z-20 w-56 rounded-2xl p-3.5 shadow-2xl border border-black/15 text-slate-800 cursor-grab active:cursor-grabbing hover:shadow-indigo-500/10 transition-shadow animate-in zoom-in-95 group"
          >
            {/* Header / Pin */}
            <div className="flex items-center justify-between pb-1.5 border-b border-black/10 text-[10px] font-bold text-slate-700">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-slate-700/40" />
                <span>{note.author || partnerName}</span>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDuplicateSticky(note);
                  }}
                  className="p-1 hover:bg-black/10 rounded transition-colors"
                  title="Duplicate Note"
                >
                  <Copy className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteSticky(note.id);
                  }}
                  className="p-1 hover:bg-black/10 rounded text-rose-700 transition-colors"
                  title="Delete Note"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Editable Text Area */}
            <textarea
              value={note.text}
              onChange={(e) => handleUpdateStickyText(note.id, e.target.value)}
              className="w-full bg-transparent resize-none text-xs font-medium text-slate-800 focus:outline-none pt-2 leading-relaxed min-h-[70px]"
              rows={3}
            />

            {/* Bottom Color Switcher */}
            <div className="flex items-center justify-between pt-1 text-[10px] text-slate-500">
              <span className="font-semibold uppercase tracking-wider text-[9px]">
                {note.badge || 'Sticky'}
              </span>
              <div className="flex items-center gap-1">
                {STICKY_COLORS.map((sc) => (
                  <button
                    key={sc.hex}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setStickyNotes((prev) =>
                        prev.map((n) => (n.id === note.id ? { ...n, color: sc.hex } : n))
                      );
                    }}
                    style={{ backgroundColor: sc.hex }}
                    className="w-3 h-3 rounded-full border border-black/20 hover:scale-125 transition-transform"
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 4. FOOTER STATUS BAR */}
      <div className="h-9 bg-[#202124] border-t border-[#3c4043] px-3 sm:px-4 flex items-center justify-between text-[11px] text-[#9aa0a6] shrink-0 z-20">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-white font-medium">Canvas Ready</span>
          </span>
          <span>•</span>
          <span>Tool: <strong className="text-white capitalize">{tool}</strong></span>
          <span>•</span>
          <span>Grid: <strong className="text-white capitalize">{gridType}</strong></span>
          {snapToGrid && (
            <span className="text-emerald-400 font-semibold">• Snap: ON</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span>{stickyNotes.length} Sticky Notes</span>
          <span>•</span>
          <button
            onClick={() => setShowMeetModal(true)}
            className="text-[#8ab4f8] hover:text-[#aecbfa] font-bold flex items-center gap-1 cursor-pointer"
          >
            <Video className="w-3 h-3" />
            <span>Google Meet Hub</span>
          </button>
        </div>
      </div>

      {/* 5. Clear Confirmation Modal */}
      {clearConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-[#202124] rounded-2xl p-5 border border-[#3c4043] max-w-sm w-full shadow-2xl text-white space-y-4">
            <h4 className="text-sm font-bold flex items-center gap-2 text-rose-400">
              <AlertTriangle className="w-4 h-4" />
              <span>Clear Whiteboard?</span>
            </h4>
            <p className="text-xs text-[#9aa0a6] leading-relaxed">
              This will erase all drawings and stamps on the shared canvas. Sticky notes will be kept.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setClearConfirmOpen(false)}
                className="px-3.5 py-2 rounded-xl bg-[#303134] text-xs font-semibold hover:bg-[#3c4043] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => executeClearCanvas(true)}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
              >
                Clear Canvas
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Google Meet Connector Modal */}
      <GoogleMeetConnectorModal
        isOpen={showMeetModal}
        onClose={() => setShowMeetModal(false)}
        currentMeetUrl={meetingUrl}
        onUpdateMeetUrl={onUpdateMeetUrl}
        partnerName={partnerName}
        partnerAvatar={partnerAvatar}
        skillTopic="Interactive Whiteboard Session"
      />
    </div>
  );
};
