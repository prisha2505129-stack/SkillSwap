import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  PenTool,
  Eraser,
  Square,
  Circle as CircleIcon,
  ArrowUpRight,
  Minus,
  RotateCcw,
  Trash2,
  Download,
  Maximize2,
  Palette,
  Sliders,
  Sparkles,
  Check,
  Flame,
  Grid,
} from 'lucide-react';
import { playSound } from '../utils/audioEffects';

interface SessionWhiteboardCardProps {
  partnerName: string;
  onOpenFullscreen?: () => void;
}

type DrawTool = 'pen' | 'highlighter' | 'eraser' | 'rect' | 'circle' | 'arrow' | 'line';
type CanvasGrid = 'dots' | 'grid' | 'blank';

const COLOR_PALETTE = [
  { name: 'Indigo', hex: '#4f46e5' },
  { name: 'Google Blue', hex: '#1a73e8' },
  { name: 'Teal', hex: '#0d9488' },
  { name: 'Emerald', hex: '#16a34a' },
  { name: 'Amber Gold', hex: '#f59e0b' },
  { name: 'Crimson Red', hex: '#ef4444' },
  { name: 'Purple', hex: '#9333ea' },
  { name: 'Hot Pink', hex: '#ec4899' },
  { name: 'Slate Dark', hex: '#1e293b' },
];

const STROKE_PRESETS = [
  { label: 'Fine', size: 2 },
  { label: 'Medium', size: 5 },
  { label: 'Bold', size: 9 },
  { label: 'Marker', size: 16 },
  { label: 'Jumbo', size: 24 },
];

export const SessionWhiteboardCard: React.FC<SessionWhiteboardCardProps> = ({
  partnerName,
  onOpenFullscreen,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Drawing Toolbar State
  const [tool, setTool] = useState<DrawTool>('pen');
  const [color, setColor] = useState<string>('#4f46e5'); // Default indigo
  const [strokeWidth, setStrokeWidth] = useState<number>(5);
  const [canvasGrid, setCanvasGrid] = useState<CanvasGrid>('dots');
  const [showStrokeSlider, setShowStrokeSlider] = useState<boolean>(false);

  // Drawing runtime state
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const snapshotRef = useRef<ImageData | null>(null);

  // Undo History
  const [undoStack, setUndoStack] = useState<ImageData[]>([]);

  // 1. Retina-Ready Canvas Initialization
  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const targetWidth = Math.max(300, rect.width);
    const targetHeight = 360; // generous drawing canvas height

    // Only resize if needed to preserve existing drawings
    if (canvas.width !== targetWidth * dpr || canvas.height !== targetHeight * dpr) {
      canvas.width = targetWidth * dpr;
      canvas.height = targetHeight * dpr;
      canvas.style.width = `${targetWidth}px`;
      canvas.style.height = `${targetHeight}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        saveUndoState();
      }
    }
  }, []);

  useEffect(() => {
    initCanvas();
    window.addEventListener('resize', initCanvas);
    return () => window.removeEventListener('resize', initCanvas);
  }, [initCanvas]);

  // 2. Save Undo Snapshot
  const saveUndoState = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    try {
      const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
      setUndoStack((prev) => [...prev.slice(-20), snap]);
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
    const previous = undoStack[undoStack.length - 2];
    setUndoStack((prev) => prev.slice(0, -1));
    ctx.putImageData(previous, 0, 0);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    playSound('click');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    saveUndoState();
  };

  const handleDownloadPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    playSound('success');

    // Composite with background
    const compCanvas = document.createElement('canvas');
    compCanvas.width = canvas.width;
    compCanvas.height = canvas.height;
    const compCtx = compCanvas.getContext('2d');
    if (!compCtx) return;

    compCtx.fillStyle = '#ffffff';
    compCtx.fillRect(0, 0, compCanvas.width, compCanvas.height);
    compCtx.drawImage(canvas, 0, 0);

    const a = document.createElement('a');
    a.download = `SREC-Session-Whiteboard-${Date.now()}.png`;
    a.href = compCanvas.toDataURL('image/png');
    a.click();
  };

  // 3. Coordinate Extraction (Mouse & Touch)
  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      const touch = e.touches[0] || (e.changedTouches && e.changedTouches[0]);
      if (!touch) return { x: 0, y: 0 };
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      };
    }
    return {
      x: (e as React.MouseEvent<HTMLCanvasElement>).clientX - rect.left,
      y: (e as React.MouseEvent<HTMLCanvasElement>).clientY - rect.top,
    };
  };

  // 4. Drawing Geometric Shapes
  const drawShape = (
    ctx: CanvasRenderingContext2D,
    toolType: DrawTool,
    startX: number,
    startY: number,
    currX: number,
    currY: number
  ) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = strokeWidth;
    ctx.fillStyle = `${color}18`; // 10% translucent tint

    ctx.beginPath();
    switch (toolType) {
      case 'rect': {
        const width = currX - startX;
        const height = currY - startY;
        ctx.fillRect(startX, startY, width, height);
        ctx.strokeRect(startX, startY, width, height);
        break;
      }
      case 'circle': {
        const rx = Math.abs(currX - startX) / 2;
        const ry = Math.abs(currY - startY) / 2;
        const cx = Math.min(startX, currX) + rx;
        const cy = Math.min(startY, currY) + ry;
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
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
        const headLength = 14;
        const dx = currX - startX;
        const dy = currY - startY;
        const angle = Math.atan2(dy, dx);

        ctx.moveTo(startX, startY);
        ctx.lineTo(currX, currY);
        ctx.stroke();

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

  // 5. Drawing Event Handlers (Mouse & Touch)
  const handleStart = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const coords = getCoordinates(e);
    setIsDrawing(true);
    setStartPos(coords);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    try {
      snapshotRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
    } catch (err) {
      // ignore
    }

    if (tool === 'pen' || tool === 'highlighter' || tool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
    }
  };

  const handleMove = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const coords = getCoordinates(e);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    if (tool === 'pen') {
      ctx.strokeStyle = color;
      ctx.lineWidth = strokeWidth;
      ctx.globalAlpha = 1.0;
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
    } else if (tool === 'highlighter') {
      ctx.strokeStyle = color;
      ctx.lineWidth = strokeWidth * 3.5;
      ctx.globalAlpha = 0.28;
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
      ctx.globalAlpha = 1.0;
    } else if (tool === 'eraser') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = strokeWidth * 5;
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
    } else {
      // Geometric live shape preview
      if (snapshotRef.current) {
        ctx.putImageData(snapshotRef.current, 0, 0);
      }
      drawShape(ctx, tool, startPos.x, startPos.y, coords.x, coords.y);
    }
  };

  const handleEnd = (e?: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    setIsDrawing(false);

    if (e) {
      const coords = getCoordinates(e);
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        if (tool === 'rect' || tool === 'circle' || tool === 'arrow' || tool === 'line') {
          if (snapshotRef.current) {
            ctx.putImageData(snapshotRef.current, 0, 0);
          }
          drawShape(ctx, tool, startPos.x, startPos.y, coords.x, coords.y);
        }
      }
    }

    saveUndoState();
  };

  return (
    <div className="pt-4 border-t border-slate-100 space-y-3">
      {/* 1. Header with Title & Fullscreen action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <PenTool className="w-4 h-4 text-indigo-600" />
            <span>Shared Whiteboard Canvas</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              Interactive
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Sketch diagrams, algorithms, and concepts with {partnerName}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onOpenFullscreen && (
            <button
              onClick={() => {
                playSound('click');
                onOpenFullscreen();
              }}
              className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
              title="Open full collaborative whiteboard studio"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Full Studio</span>
            </button>
          )}

          <button
            onClick={handleDownloadPNG}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
            title="Download Whiteboard PNG"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={handleUndo}
            disabled={undoStack.length <= 1}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 transition-colors cursor-pointer"
            title="Undo"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={handleClear}
            className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
            title="Clear Canvas"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. EXPRESSIVE DRAWING TOOLBAR: Tools, Colors, and Stroke Size Options */}
      <div className="p-3 bg-slate-50 border border-slate-200/90 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        {/* Left: Tools Selection */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
          <button
            type="button"
            onClick={() => {
              setTool('pen');
              playSound('click');
            }}
            className={`p-2 rounded-lg transition-all cursor-pointer ${
              tool === 'pen'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            title="Freehand Pen"
          >
            <PenTool className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setTool('highlighter');
              playSound('click');
            }}
            className={`p-2 rounded-lg transition-all cursor-pointer ${
              tool === 'highlighter'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            title="Translucent Highlighter"
          >
            <Flame className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setTool('eraser');
              playSound('click');
            }}
            className={`p-2 rounded-lg transition-all cursor-pointer ${
              tool === 'eraser'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            title="Eraser"
          >
            <Eraser className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-4 bg-slate-200 mx-0.5" />

          {/* Shapes */}
          <button
            type="button"
            onClick={() => {
              setTool('rect');
              playSound('click');
            }}
            className={`p-2 rounded-lg transition-all cursor-pointer ${
              tool === 'rect' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
            title="Rectangle"
          >
            <Square className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setTool('circle');
              playSound('click');
            }}
            className={`p-2 rounded-lg transition-all cursor-pointer ${
              tool === 'circle' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
            title="Circle"
          >
            <CircleIcon className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setTool('arrow');
              playSound('click');
            }}
            className={`p-2 rounded-lg transition-all cursor-pointer ${
              tool === 'arrow' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
            title="Arrow"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setTool('line');
              playSound('click');
            }}
            className={`p-2 rounded-lg transition-all cursor-pointer ${
              tool === 'line' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
            title="Straight Line"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Center: Stroke Size Options */}
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-1 text-xs font-bold text-slate-700">
            <Sliders className="w-3.5 h-3.5 text-indigo-600" />
            <span className="text-[11px] text-slate-500 font-semibold">Stroke:</span>
          </div>

          <div className="flex items-center gap-1">
            {STROKE_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setStrokeWidth(p.size);
                  playSound('click');
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  strokeWidth === p.size
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
                title={`${p.label} (${p.size}px)`}
              >
                <span
                  style={{
                    width: Math.min(10, Math.max(3, p.size)),
                    height: Math.min(10, Math.max(3, p.size)),
                    backgroundColor: strokeWidth === p.size ? '#ffffff' : color,
                  }}
                  className="rounded-full shrink-0"
                />
                <span>{p.label}</span>
              </button>
            ))}
          </div>

          {/* Stroke Slider Toggle */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowStrokeSlider(!showStrokeSlider)}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title="Custom stroke width slider"
            >
              <span className="font-mono text-[10px] font-bold text-indigo-600">{strokeWidth}px</span>
            </button>
            {showStrokeSlider && (
              <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 bg-white p-3 rounded-xl border border-slate-200 shadow-xl z-30 w-44 space-y-1.5 animate-in zoom-in-95">
                <div className="flex justify-between text-[11px] font-bold text-slate-700">
                  <span>Custom Width</span>
                  <span className="text-indigo-600 font-mono">{strokeWidth}px</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="24"
                  value={strokeWidth}
                  onChange={(e) => setStrokeWidth(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right: Color Palette Swatches */}
        <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-1 pr-1 text-slate-400">
            <Palette className="w-3.5 h-3.5 text-indigo-600" />
          </div>

          <div className="flex items-center gap-1.5">
            {COLOR_PALETTE.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => {
                  setColor(c.hex);
                  playSound('click');
                }}
                style={{ backgroundColor: c.hex }}
                className={`w-5 h-5 rounded-full transition-transform cursor-pointer relative flex items-center justify-center ${
                  color === c.hex
                    ? 'scale-115 ring-2 ring-indigo-500 ring-offset-2'
                    : 'hover:scale-110'
                }`}
                title={c.name}
              >
                {color === c.hex && (
                  <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                )}
              </button>
            ))}

            {/* Custom Color Input */}
            <label
              className="w-5 h-5 rounded-full border border-dashed border-slate-300 hover:border-indigo-500 flex items-center justify-center cursor-pointer transition-colors overflow-hidden"
              title="Pick Custom Color"
            >
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="opacity-0 w-0 h-0 absolute"
              />
              <span className="text-[10px] text-slate-400 font-bold">+</span>
            </label>
          </div>

          {/* Grid Background Switcher */}
          <div className="border-l border-slate-200 pl-2 ml-1 flex items-center gap-0.5">
            {(['dots', 'grid', 'blank'] as CanvasGrid[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setCanvasGrid(g)}
                className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase transition-colors cursor-pointer ${
                  canvasGrid === g
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. CANVAS DRAWING SURFACE */}
      <div
        ref={containerRef}
        className={`w-full rounded-2xl border border-slate-200 overflow-hidden relative shadow-inner select-none ${
          canvasGrid === 'dots'
            ? 'bg-white bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px]'
            : canvasGrid === 'grid'
            ? 'bg-white bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] [background-size:20px_20px]'
            : 'bg-white'
        }`}
        style={{ height: '360px' }}
      >
        <canvas
          ref={canvasRef}
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={() => handleEnd()}
          onTouchStart={handleStart}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
          className={`w-full h-full touch-none ${
            tool === 'eraser' ? 'cursor-cell' : 'cursor-crosshair'
          }`}
        />

        {/* Bottom subtle indicator */}
        <div className="absolute bottom-2 left-3 pointer-events-none flex items-center gap-1.5 text-[10px] text-slate-400 font-medium bg-white/80 backdrop-blur-xs px-2.5 py-1 rounded-full border border-slate-200/60 shadow-2xs">
          <span
            style={{ backgroundColor: color }}
            className="w-2 h-2 rounded-full inline-block"
          />
          <span>Tool: <strong className="capitalize text-slate-700">{tool}</strong></span>
          <span>•</span>
          <span>Stroke: <strong className="text-slate-700">{strokeWidth}px</strong></span>
        </div>
      </div>
    </div>
  );
};
