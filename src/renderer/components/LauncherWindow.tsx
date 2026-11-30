import React from 'react';
import { 
  Mic, 
  Camera, 
  ShieldCheck, 
  Sparkles, 
  Sliders, 
  X, 
  ArrowRight, 
  Headphones, 
  Code2, 
  Eye, 
  CheckCircle2,
  FileCheck
} from 'lucide-react';
import { HeartLogo } from './HeartLogo';

interface LauncherWindowProps {
  onSelectMode: (mode: 'interview' | 'exam') => void;
  onOpenSettings: () => void;
  onClose: () => void;
}

export const LauncherWindow: React.FC<LauncherWindowProps> = ({
  onSelectMode,
  onOpenSettings,
  onClose,
}) => {
  return (
    <div className="w-full h-full flex flex-col justify-between p-6 bg-white/25 border border-white/40 rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.18)] backdrop-blur-3xl text-slate-900 select-none animate-in fade-in duration-300">
      
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-white/30">
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-white/50 border border-white/60 flex items-center justify-center shadow-sm">
            <HeartLogo className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base font-extrabold text-slate-950 tracking-wide">Luv-Neo Assistant</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/50 text-slate-900 border border-white/50 flex items-center space-x-1 shadow-sm">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                <span>Stealth Active</span>
              </span>
            </div>
            <p className="text-xs text-slate-700 font-medium mt-0.5">Choose your session mode to launch the transparent overlay</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-white/30 hover:bg-white/50 text-slate-800 border border-white/40 transition-all cursor-pointer shadow-sm"
            title="Configure API Keys & Hotkeys"
          >
            <Sliders className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/30 hover:bg-rose-100 text-slate-700 hover:text-rose-700 border border-white/40 transition-all cursor-pointer shadow-sm"
            title="Exit application"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Choice Cards: Interview vs Exam */}
      <div className="grid grid-cols-2 gap-5 my-auto py-2">
        
        {/* CARD 1: INTERVIEW MODE */}
        <div 
          onClick={() => onSelectMode('interview')}
          className="group relative p-6 rounded-2xl bg-white/35 hover:bg-white/55 border border-white/50 shadow-sm backdrop-blur-xl cursor-pointer transition-all duration-300 hover:scale-[1.02] flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100/80 text-emerald-800 flex items-center justify-center border border-emerald-200/80 group-hover:scale-110 transition-transform shadow-sm">
                <Mic className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold text-slate-800 bg-white/50 px-2.5 py-0.5 rounded-full border border-white/60 shadow-sm">
                Voice & Audio
              </span>
            </div>

            <h3 className="text-base font-extrabold text-slate-950 group-hover:text-emerald-950 transition-colors">
              Interview Mode
            </h3>
            <p className="text-xs text-slate-700 mt-1 leading-relaxed font-medium">
              Listens to questions via dual microphone & system loopback, generating instant structured answers.
            </p>

            <div className="mt-4 space-y-2 text-xs text-slate-800 font-medium">
              <div className="flex items-center space-x-2">
                <Headphones className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Dual-audio capture & speech transcription</span>
              </div>
              <div className="flex items-center space-x-2">
                <Sparkles className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Auto-answers on interviewer speech pauses</span>
              </div>
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Excluded from Zoom, Teams & Meet screens</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-3 border-t border-white/30 flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-emerald-900">
            <span>Launch Interview Overlay</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* CARD 2: EXAM / ASSESSMENT MODE */}
        <div 
          onClick={() => onSelectMode('exam')}
          className="group relative p-6 rounded-2xl bg-white/35 hover:bg-white/55 border border-white/50 shadow-sm backdrop-blur-xl cursor-pointer transition-all duration-300 hover:scale-[1.02] flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100/80 text-blue-800 flex items-center justify-center border border-blue-200/80 group-hover:scale-110 transition-transform shadow-sm">
                <Camera className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold text-slate-800 bg-white/50 px-2.5 py-0.5 rounded-full border border-white/60 shadow-sm">
                Screen & Vision
              </span>
            </div>

            <h3 className="text-base font-extrabold text-slate-950 group-hover:text-blue-950 transition-colors">
              Exam Mode
            </h3>
            <p className="text-xs text-slate-700 mt-1 leading-relaxed font-medium">
              Reads coding problems, test questions, and diagrams on your screen to produce step-by-step solutions and copyable code.
            </p>

            <div className="mt-4 space-y-2 text-xs text-slate-800 font-medium">
              <div className="flex items-center space-x-2">
                <Eye className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                <span>1-Click screen snapshot (<kbd className="px-1.5 py-0.2 bg-white/60 rounded font-mono text-[10px] font-bold">Ctrl+⇧+Enter</kbd>)</span>
              </div>
              <div className="flex items-center space-x-2">
                <Code2 className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                <span>Direct question typing with instant solution</span>
              </div>
              <div className="flex items-center space-x-2">
                <FileCheck className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                <span>MCQ solver & mathematical proofs</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-3 border-t border-white/30 flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-900">
            <span>Launch Exam Overlay</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

      </div>

      {/* Footer Info & API Key Status */}
      <div className="pt-3 border-t border-white/30 flex items-center justify-between text-xs text-slate-700">
        <div className="flex items-center space-x-2 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          <span>Gemini Multimodal Active: <strong className="text-slate-950 font-bold">gemini-3.5-flash-lite</strong> (Ultra-Fast)</span>
        </div>

        <div className="flex items-center space-x-4 font-mono text-[11px] text-slate-700">
          <span><strong className="text-slate-900">Ctrl+Shift+H</strong> Toggle Hide</span>
          <span><strong className="text-slate-900">Ctrl+Shift+Enter</strong> Read Screen</span>
        </div>
      </div>

    </div>
  );
};

export default LauncherWindow;
