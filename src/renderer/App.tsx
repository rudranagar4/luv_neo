import React, { useState, useEffect } from 'react';
import { LauncherWindow } from './components/LauncherWindow';
import { FloatingToolbar } from './components/FloatingToolbar';
import { ResponseFeed } from './components/ResponseFeed';
import { DashboardModal } from './components/DashboardModal';
import { SettingsModal } from './components/SettingsModal';
import { HeartLogo } from './components/HeartLogo';
import type { AppSettings } from '../types/electron';

export const App: React.FC = () => {
  // Mode: starts with 'launcher', switches to 'interview' or 'exam'
  const [appMode, setAppMode] = useState<'launcher' | 'interview' | 'exam'>('launcher');
  const [status, setStatus] = useState<'listening' | 'thinking' | 'idle' | 'screen-reading'>('idle');
  const [isAutoAnswer, setIsAutoAnswer] = useState(true);
  const [isExpanded, setIsExpanded] = useState(true);
  const [micLevel, setMicLevel] = useState(0.25);
  const [systemLevel, setSystemLevel] = useState(0.4);
  const [isContentProtected, setIsContentProtected] = useState(true);
  const [isClickThrough, setIsClickThrough] = useState(false);
  const [overlayOpacity, setOverlayOpacity] = useState(0.95);
  const [isBubbleMode, setIsBubbleMode] = useState(false);

  // Content & AI Feeds
  const [transcript, setTranscript] = useState('');
  const [interviewerText, setInterviewerText] = useState('');
  const [aiResponse, setAiResponse] = useState<string>('');
  const [screenImage, setScreenImage] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);

  // Modals
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Audio simulation timer for visual feedback when listening in Interview mode
  useEffect(() => {
    const meterInterval = setInterval(() => {
      if (status === 'listening' && appMode === 'interview') {
        setMicLevel(0.1 + Math.random() * 0.45);
        setSystemLevel(0.1 + Math.random() * 0.35);
      } else {
        setMicLevel(0);
        setSystemLevel(0);
      }
    }, 150);

    return () => clearInterval(meterInterval);
  }, [status, appMode]);

  // IPC Hotkey Listeners & Initialization
  useEffect(() => {
    if (!window.electron) return;

    const cleanupHotkey = window.electron.onHotkey((action) => {
      if (action === 'answer') {
        handleTriggerAnswer();
      } else if (action === 'readScreen') {
        handleTriggerScreenRead();
      } else if (action === 'chat') {
        setIsExpanded(true);
      } else if (action === 'clear') {
        handleTriggerClear();
      }
    });

    window.electron.getSettings().then((s) => {
      setIsContentProtected(s.contentProtection);
      setOverlayOpacity(s.overlayOpacity);
      setIsAutoAnswer(s.autoAnswer);
    });

    return () => {
      cleanupHotkey();
    };
  }, [appMode, transcript, screenImage]);

  // Handle Mode Selection from Launcher Window
  const handleSelectMode = async (mode: 'interview' | 'exam') => {
    setAppMode(mode);
    setIsExpanded(true);
    setIsBubbleMode(false);

    if (mode === 'interview') {
      setStatus('listening');
      setTranscript('Listening for interview questions...');
      setInterviewerText('Interview Mode Active. Real-time audio stream ready.');
      setAiResponse(`### 🎙️ Interview Mode Ready
- **Microphone & Loopback**: Monitoring active.
- **Auto-Answer**: Enabled (Press <kbd>Ctrl + Enter</kbd> to force answer).
- **Stealth Protection**: Overlay is excluded from screen share / recording.`);
    } else {
      setStatus('idle');
      setTranscript('');
      setInterviewerText('');
      setAiResponse(`### 📸 Exam & Problem Solver Ready
- **Type or Paste**: Directly enter questions in the bar below and click **Solve** (or press Enter).
- **Capture Screen**: Press <kbd>Ctrl + Shift + Enter</kbd> or click **Capture Screen** to analyze any problem, MCQ, or diagram.
- **AI Engine**: Google Gemini Flash Multimodal Vision connected.`);
    }

    if (window.electron) {
      await window.electron.transitionToOverlay(mode);
    }
  };

  const handleReturnToLauncher = async () => {
    setAppMode('launcher');
    setStatus('idle');
    setIsBubbleMode(false);
    if (window.electron) {
      await window.electron.transitionToLauncher();
    }
  };

  // Minimize to small circular movable bubble
  const handleMinimizeToBubble = async () => {
    setIsBubbleMode(true);
    if (window.electron) {
      await window.electron.minimizeToBubble();
    }
  };

  // Restore from small circular movable bubble
  const handleRestoreFromBubble = async () => {
    setIsBubbleMode(false);
    if (window.electron) {
      await window.electron.restoreFromBubble(appMode);
    }
  };

  // Bubble Drag & Click handler
  const handleBubbleMouseDown = (e: React.MouseEvent) => {
    let startX = e.screenX;
    let startY = e.screenY;
    let hasMoved = false;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.screenX - startX;
      const dy = moveEvent.screenY - startY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        hasMoved = true;
      }
      startX = moveEvent.screenX;
      startY = moveEvent.screenY;
      window.electron?.moveWindow(dx, dy);
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      if (!hasMoved) {
        handleRestoreFromBubble();
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleToggleContentProtection = async () => {
    const next = !isContentProtected;
    setIsContentProtected(next);
    if (window.electron) {
      await window.electron.setContentProtection(next);
    }
  };

  const handleToggleClickThrough = async () => {
    const next = !isClickThrough;
    setIsClickThrough(next);
    if (window.electron) {
      await window.electron.setClickThrough(next);
    }
  };

  const handleTriggerAnswer = async () => {
    setIsThinking(true);
    setStatus('thinking');

    try {
      if (window.electron) {
        const prompt = transcript || 'Provide the optimal technical solution and architectural code based on the context.';
        const result = await window.electron.analyzeScreenVision(prompt, screenImage || undefined);
        setAiResponse(result.answer);
      }
    } catch (err: any) {
      setAiResponse(`**Error generating answer:** ${err.message || String(err)}`);
    } finally {
      setIsThinking(false);
      setStatus(appMode === 'interview' ? 'listening' : 'idle');
      setIsExpanded(true);
    }
  };

  // Screen reading & vision analysis
  const handleTriggerScreenRead = async () => {
    setStatus('screen-reading');
    setIsThinking(true);
    setIsExpanded(true);
    setAiResponse('📸 *Capturing screen and analyzing with Gemini Vision...*');

    try {
      if (window.electron) {
        const capture = await window.electron.captureScreen();
        if (capture) {
          setScreenImage(capture.imageBase64);
          const prompt = appMode === 'exam'
            ? 'Carefully analyze the test question, MCQ, or coding problem in this screenshot. State the exact correct answer/option first in bold, followed by a succinct step-by-step proof or clean implementation.'
            : 'Analyze the problem on this screen and provide the optimal solution with code.';

          const result = await window.electron.analyzeScreenVision(prompt, capture.imageBase64);
          setAiResponse(result.answer);
        } else {
          setAiResponse('**Notice:** Could not capture screen display. Ensure permissions are granted.');
        }
      }
    } catch (err: any) {
      setAiResponse(`**Screen Analysis Error:** ${err.message || String(err)}`);
    } finally {
      setIsThinking(false);
      setStatus(appMode === 'interview' ? 'listening' : 'idle');
    }
  };

  // Direct question typing from toolbar or feed
  const handleDirectQuerySubmit = async (query: string) => {
    setIsThinking(true);
    setStatus('thinking');
    setIsExpanded(true);
    setTranscript(`Question: ${query}`);
    setAiResponse('⏳ *Solving problem with Gemini...*');

    try {
      if (window.electron) {
        let result;
        try {
          result = await window.electron.analyzeScreenVision(query, screenImage || undefined);
        } catch {
          result = await window.electron.analyzeScreenVision(query, undefined);
        }
        setAiResponse(result.answer);
      }
    } catch (err: any) {
      setAiResponse(`**Error solving question:** ${err.message || String(err)}`);
    } finally {
      setIsThinking(false);
      setStatus(appMode === 'interview' ? 'listening' : 'idle');
    }
  };

  const handleTriggerChat = () => {
    setIsExpanded(!isExpanded);
  };

  const handleTriggerClear = () => {
    setTranscript('');
    setInterviewerText('');
    setAiResponse('');
    setScreenImage(null);
  };

  const handleSendFollowUp = async (question: string) => {
    handleDirectQuerySubmit(question);
  };

  // 1. CIRCULAR MOVABLE FLOATING BUBBLE NOTIFICATION VIEW (When Minimized)
  if (isBubbleMode) {
    return (
      <div 
        onMouseDown={handleBubbleMouseDown}
        className="w-screen h-screen flex items-center justify-center p-0 m-0 bg-transparent overflow-hidden select-none cursor-move"
        title="Luv-Neo Assistant (Click to Restore, Drag to Reposition)"
      >
        <div className="group relative w-14 h-14 rounded-full bg-white/35 border-2 border-white/60 shadow-[0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-3xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-move">
          <HeartLogo className="w-8 h-8" />
          {/* Active status pulse */}
          <span className="absolute bottom-1 right-1 w-2.5 h-2.5 bg-emerald-500 border border-white rounded-full animate-ping" />
          <span className="absolute bottom-1 right-1 w-2.5 h-2.5 bg-emerald-500 border border-white rounded-full" />
        </div>
      </div>
    );
  }

  // 2. LAUNCHER WINDOW VIEW (Normal window on first execution)
  if (appMode === 'launcher') {
    return (
      <div className="w-screen h-screen p-4 flex items-center justify-center bg-transparent">
        <LauncherWindow
          onSelectMode={handleSelectMode}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onClose={() => window.electron?.closeApp()}
        />

        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          onSettingsUpdated={(updated: AppSettings) => {
            setIsContentProtected(updated.contentProtection);
            setOverlayOpacity(updated.overlayOpacity);
            setIsAutoAnswer(updated.autoAnswer);
          }}
        />
      </div>
    );
  }

  // 3. STEALTH FLOATING OVERLAY VIEW (Glassmorphic)
  return (
    <div
      style={{ opacity: overlayOpacity }}
      className="w-screen h-screen flex flex-col justify-end items-center p-4 overflow-hidden pointer-events-auto transition-opacity duration-200"
    >
      {/* Expanded Response & Transcript Feed (Glassmorphism) */}
      {isExpanded && (
        <ResponseFeed
          transcript={transcript}
          interviewerText={interviewerText}
          aiResponse={aiResponse}
          screenImage={screenImage}
          isThinking={isThinking}
          onClearScreen={() => setScreenImage(null)}
          onSendFollowUp={handleSendFollowUp}
        />
      )}

      {/* Floating Pill Toolbar */}
      <FloatingToolbar
        mode={appMode}
        status={status}
        isAutoAnswer={isAutoAnswer}
        onToggleAutoAnswer={() => setIsAutoAnswer(!isAutoAnswer)}
        isExpanded={isExpanded}
        onToggleExpand={() => setIsExpanded(!isExpanded)}
        micLevel={micLevel}
        systemLevel={systemLevel}
        isContentProtected={isContentProtected}
        onToggleContentProtection={handleToggleContentProtection}
        isClickThrough={isClickThrough}
        onToggleClickThrough={handleToggleClickThrough}
        onTriggerAnswer={handleTriggerAnswer}
        onTriggerScreenRead={handleTriggerScreenRead}
        onTriggerChat={handleTriggerChat}
        onTriggerClear={handleTriggerClear}
        onOpenDashboard={() => setIsDashboardOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onExit={handleReturnToLauncher}
        onMinimizeToBubble={handleMinimizeToBubble}
        onDirectQuerySubmit={handleDirectQuerySubmit}
        sessionTime={appMode === 'exam' ? 'Exam Mode' : '09:13 (Free)'}
      />

      {/* Sessions & Document Dashboard Modal */}
      <DashboardModal
        isOpen={isDashboardOpen}
        onClose={() => setIsDashboardOpen(false)}
        onStartSession={(title) => {
          setInterviewerText(`Interviewer: "Welcome to your session for ${title}!"`);
          setIsExpanded(true);
        }}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSettingsUpdated={(updated: AppSettings) => {
          setIsContentProtected(updated.contentProtection);
          setOverlayOpacity(updated.overlayOpacity);
          setIsAutoAnswer(updated.autoAnswer);
        }}
      />
    </div>
  );
};

export default App;
