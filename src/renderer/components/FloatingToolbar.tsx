import React, { useState } from 'react';
import { 
  Mic, 
  Volume2, 
  CornerDownLeft, 
  Camera, 
  MessageSquare, 
  Delete, 
  Move, 
  Maximize2, 
  Minimize2, 
  MoreVertical, 
  ShieldCheck, 
  ShieldAlert,
  Sliders,
  LayoutDashboard,
  Minus,
  Plus,
  Send,
  Sparkles
} from 'lucide-react';
import { HeartLogo } from './HeartLogo';

interface FloatingToolbarProps {
  mode: 'interview' | 'exam';
  status: 'listening' | 'thinking' | 'idle' | 'screen-reading';
  isAutoAnswer: boolean;
  onToggleAutoAnswer: () => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
  micLevel: number;
  systemLevel: number;
  isContentProtected: boolean;
  onToggleContentProtection: () => void;
  isClickThrough: boolean;
  onToggleClickThrough: () => void;
  onTriggerAnswer: () => void;
  onTriggerScreenRead: () => void;
  onTriggerChat: () => void;
  onTriggerClear: () => void;
  onOpenDashboard: () => void;
  onOpenSettings: () => void;
  onExit: () => void;
  onMinimizeToBubble: () => void;
  onDirectQuerySubmit?: (query: string) => void;
  sessionTime?: string;
}

export const FloatingToolbar: React.FC<FloatingToolbarProps> = ({
  mode,
  status,
  isAutoAnswer,
  onToggleAutoAnswer,
  isExpanded,
  onToggleExpand,
  micLevel,
  systemLevel,
  isContentProtected,
  onToggleContentProtection,
  isClickThrough,
  onToggleClickThrough,
  onTriggerAnswer,
  onTriggerScreenRead,
  onTriggerChat,
  onTriggerClear,
  onOpenDashboard,
  onOpenSettings,
  onExit,
  onMinimizeToBubble,
  onDirectQuerySubmit,
  sessionTime = '09:13 (Free)',
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [directQuery, setDirectQuery] = useState('');

  const handleDirectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!directQuery.trim()) return;
    onDirectQuerySubmit?.(directQuery.trim());
    setDirectQuery('');
  };

  // Dragging support
  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('.app-no-drag')) return;

    let startX = e.screenX;
    let startY = e.screenY;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.screenX - startX;
      const dy = moveEvent.screenY - startY;
      startX = moveEvent.screenX;
      startY = moveEvent.screenY;
      window.electron?.moveWindow(dx, dy);
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  return (
    <div className="flex flex-col items-center select-none" onMouseDown={handleMouseDown}>
      {/* Top Floating Badges (Frosted Glass Pill Badges) */}
      <div className="mb-2 flex items-center space-x-2">
        {mode === 'interview' ? (
          <button
            onClick={onToggleAutoAnswer}
            className={`app-no-drag px-3.5 py-1 rounded-full text-xs font-semibold flex items-center space-x-1.5 shadow-sm backdrop-blur-xl transition-all duration-200 border ${
              isAutoAnswer 
                ? 'bg-white/40 text-emerald-900 border-white/50' 
                : 'bg-white/25 text-slate-700 border-white/40'
            }`}
            title="Toggle automatic AI response generation on speech pauses"
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isAutoAnswer ? 'bg-emerald-600 animate-pulse' : 'bg-slate-500'}`} />
            <span>Auto Answer {isAutoAnswer ? 'On' : 'Off'}</span>
          </button>
        ) : (
          <div className="px-3.5 py-1 rounded-full text-xs font-semibold bg-white/30 text-slate-800 border border-white/40 shadow-sm backdrop-blur-xl flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-800" />
            <span>Exam Mode (Vision & Screen Solver)</span>
          </div>
        )}

        {/* Screen Protection Stealth Badge */}
        <button
          onClick={onToggleContentProtection}
          className={`app-no-drag px-3 py-1 rounded-full text-xs font-semibold flex items-center space-x-1.5 border backdrop-blur-xl transition-all shadow-sm ${
            isContentProtected
              ? 'bg-white/30 text-slate-800 border-white/40'
              : 'bg-rose-50/60 text-rose-800 border-rose-300/60'
          }`}
          title={isContentProtected ? "Stealth Active: Window is hidden from screen shares/recordings" : "Stealth Disabled"}
        >
          {isContentProtected ? <ShieldCheck className="w-3.5 h-3.5 text-slate-800" /> : <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />}
          <span>{isContentProtected ? 'Stealth' : 'Visible'}</span>
        </button>

        {/* Click-Through Mode Badge */}
        {isClickThrough && (
          <button
            onClick={onToggleClickThrough}
            className="app-no-drag px-3 py-1 rounded-full text-xs font-semibold bg-amber-100/70 text-amber-900 border border-amber-300/60 backdrop-blur-xl shadow-sm"
            title="Click-Through Mode active (Ctrl+Shift+X to disable)"
          >
            Click-Thru Active
          </button>
        )}
      </div>

      {/* Main Frosted Glass Pill Toolbar */}
      <div className="w-full max-w-[840px] h-12 bg-white/30 border border-white/40 rounded-full shadow-[0_10px_35px_rgba(0,0,0,0.15)] backdrop-blur-3xl px-3 flex items-center justify-between space-x-2 text-slate-900">
        
        {/* Left Section: Status & Mode Indicators */}
        <div className="flex items-center space-x-2 pl-0.5">
          {mode === 'interview' ? (
            <>
              {/* Interview Status Pill */}
              <div className="flex items-center space-x-2 bg-white/45 px-3 py-1.5 rounded-full border border-white/50 shadow-sm">
                <div className="flex items-end space-x-0.5 h-3.5 w-4">
                  <span className={`w-0.5 bg-emerald-600 rounded-full transition-all duration-100 ${status === 'listening' ? 'animate-wave-1' : 'h-1'}`} />
                  <span className={`w-0.5 bg-emerald-600 rounded-full transition-all duration-100 ${status === 'listening' ? 'animate-wave-2' : 'h-2'}`} />
                  <span className={`w-0.5 bg-emerald-600 rounded-full transition-all duration-100 ${status === 'listening' ? 'animate-wave-3' : 'h-1'}`} />
                  <span className={`w-0.5 bg-emerald-600 rounded-full transition-all duration-100 ${status === 'listening' ? 'animate-wave-4' : 'h-2.5'}`} />
                </div>

                <span className="text-xs font-bold text-slate-800">
                  {status === 'listening' && 'Listening...'}
                  {status === 'thinking' && 'Thinking...'}
                  {status === 'screen-reading' && 'Reading Screen...'}
                  {status === 'idle' && 'Ready'}
                </span>
              </div>

              {/* Audio Input Meters */}
              <div className="flex items-center space-x-1.5 px-1 py-1">
                <div className="relative group cursor-pointer" title="System Audio Loopback">
                  <Volume2 className="w-4 h-4 text-slate-700" />
                  <span className={`absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full ${systemLevel > 0.05 ? 'bg-emerald-600' : 'bg-slate-400'}`} />
                </div>
                <div className="relative group cursor-pointer flex items-center" title="Microphone Input">
                  <Mic className="w-4 h-4 text-slate-700" />
                  <span className={`absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full ${micLevel > 0.05 ? 'bg-emerald-600' : 'bg-slate-400'}`} />
                </div>
              </div>
            </>
          ) : (
            /* Exam Mode Status Pill */
            <div className="flex items-center space-x-2 bg-white/45 px-3 py-1.5 rounded-full border border-white/50 shadow-sm">
              <HeartLogo className="w-4 h-4" />
              <span className="text-xs font-bold text-slate-800">
                {status === 'thinking' || status === 'screen-reading' ? 'Analyzing...' : 'Exam Solver'}
              </span>
            </div>
          )}
        </div>

        {/* Center Section: Input or Answer Buttons */}
        {mode === 'exam' ? (
          <form onSubmit={handleDirectSubmit} className="app-no-drag flex items-center space-x-1.5 flex-1 max-w-[380px] mx-1">
            <input
              type="text"
              value={directQuery}
              onChange={(e) => setDirectQuery(e.target.value)}
              placeholder="Type question or code problem..."
              className="w-full bg-white/35 border border-white/40 rounded-full px-3.5 py-1.5 text-xs text-slate-900 placeholder-slate-500 focus:outline-none focus:bg-white/50 focus:border-white/60 font-medium transition-colors"
            />
            <button
              type="submit"
              disabled={!directQuery.trim() || status === 'thinking'}
              className="px-3.5 py-1.5 bg-white/55 hover:bg-white/75 active:bg-white/85 disabled:opacity-40 text-slate-900 border border-white/50 rounded-full text-xs font-bold flex items-center space-x-1 shadow-sm transition-all shrink-0 cursor-pointer"
              title="Solve typed question (Enter)"
            >
              <span>Solve</span>
              <CornerDownLeft className="w-3 h-3 text-slate-800" />
            </button>
          </form>
        ) : (
          <div className="flex items-center space-x-1.5">
            <button
              onClick={onTriggerAnswer}
              className="app-no-drag px-3.5 py-1.5 bg-white/45 hover:bg-white/65 active:bg-white/75 text-xs font-bold rounded-full border border-white/50 text-slate-800 flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
              title="Generate AI response from current speech (Ctrl + Enter)"
            >
              <span>Answer</span>
              <span className="text-[10px] text-slate-700 bg-white/50 px-1.5 py-0.5 rounded flex items-center space-x-0.5 font-mono">
                <span>Ctrl</span>
                <CornerDownLeft className="w-2.5 h-2.5 ml-0.5" />
              </span>
            </button>
          </div>
        )}

        {/* Action Controls & Utilities */}
        <div className="flex items-center space-x-1.5">
          {/* Capture Screen Button */}
          <button
            onClick={onTriggerScreenRead}
            disabled={status === 'screen-reading' || status === 'thinking'}
            className="app-no-drag px-3.5 py-1.5 bg-white/45 hover:bg-white/65 active:bg-white/75 disabled:opacity-40 text-xs font-bold rounded-full border border-white/50 text-slate-800 flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
            title="Capture screen context and solve with Gemini Vision (Ctrl + Shift + Enter)"
          >
            <Camera className="w-3.5 h-3.5 text-slate-800" />
            <span>Capture Screen</span>
            <span className="text-[10px] text-slate-700 bg-white/50 px-1.5 py-0.5 rounded flex items-center space-x-0.5 font-mono">
              <span>Ctrl ↵</span>
            </span>
          </button>

          {/* Clear Button */}
          <button
            onClick={onTriggerClear}
            className="app-no-drag px-2.5 py-1 hover:bg-white/40 text-xs font-semibold rounded-full text-slate-700 hover:text-slate-950 transition-all cursor-pointer"
            title="Clear Feed (Ctrl + Shift + Backspace)"
          >
            Clear
          </button>

          {/* Minimize to Bubble Button */}
          <button
            onClick={onMinimizeToBubble}
            className="app-no-drag p-1 text-slate-700 hover:text-slate-950 hover:bg-white/40 rounded-full transition-colors cursor-pointer"
            title="Minimize to floating movable bubble widget"
          >
            <Minus className="w-4 h-4" />
          </button>

          {/* Expand/Collapse Response Panel */}
          <button
            onClick={onToggleExpand}
            className="app-no-drag p-1 text-slate-700 hover:text-slate-950 hover:bg-white/40 rounded-full transition-colors cursor-pointer"
            title={isExpanded ? "Collapse Response Feed" : "Expand Response Feed"}
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          {/* Exit / Return to Launcher Button */}
          <button
            onClick={onExit}
            className="app-no-drag px-4 py-1 bg-red-500 hover:bg-red-600 active:bg-red-700 text-white text-xs font-bold rounded-full shadow-md border border-red-400/50 transition-all ml-1 cursor-pointer"
            title="Return to Launcher / Exit Mode"
          >
            Exit
          </button>
        </div>

      </div>
    </div>
  );
};

export default FloatingToolbar;
