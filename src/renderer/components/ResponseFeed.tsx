import React, { useState, useRef, useEffect } from 'react';
import { Copy, Check, Sparkles, Send, Eye, X, Terminal, BrainCircuit, Settings, MessageSquare } from 'lucide-react';

interface ResponseFeedProps {
  transcript: string;
  interviewerText?: string;
  aiResponse: string;
  screenImage?: string | null;
  isThinking: boolean;
  onClearScreen: () => void;
  onSendFollowUp: (question: string) => void;
}

export const ResponseFeed: React.FC<ResponseFeedProps> = ({
  transcript,
  interviewerText,
  aiResponse,
  screenImage,
  isThinking,
  onClearScreen,
  onSendFollowUp,
}) => {
  const [followUp, setFollowUp] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const feedEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, aiResponse, isThinking]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleCopyAll = () => {
    navigator.clipboard.writeText(aiResponse);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUp.trim()) return;
    onSendFollowUp(followUp.trim());
    setFollowUp('');
  };

  // Helper to parse inline markdown (bold, italic, code, kbd)
  const renderInlineMarkdown = (text: string): React.ReactNode => {
    // Replace markdown patterns: **bold**, `code`, <kbd>key</kbd>
    const tokens: React.ReactNode[] = [];
    const regex = /(\*\*[^*]+\*\*|\+\+[^+]+\+\+|`[^`]+`|<kbd>[^<]+<\/kbd>|\*[^*]+\*)/g;
    let lastIdx = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIdx) {
        tokens.push(text.substring(lastIdx, match.index));
      }
      const raw = match[0];
      if ((raw.startsWith('**') && raw.endsWith('**')) || (raw.startsWith('++') && raw.endsWith('++'))) {
        const inner = raw.slice(2, -2);
        tokens.push(<strong key={match.index} className="font-bold text-slate-950">{inner}</strong>);
      } else if (raw.startsWith('`') && raw.endsWith('`')) {
        const inner = raw.slice(1, -1);
        tokens.push(
          <code key={match.index} className="px-1.5 py-0.5 rounded bg-white/60 border border-white/60 text-slate-900 font-mono text-[11px] font-semibold">
            {inner}
          </code>
        );
      } else if (raw.startsWith('<kbd>') && raw.endsWith('</kbd>')) {
        const inner = raw.slice(5, -6);
        tokens.push(
          <kbd key={match.index} className="px-1.5 py-0.5 rounded bg-white/70 border border-white/60 text-slate-900 font-mono text-[10px] shadow-sm font-semibold">
            {inner}
          </kbd>
        );
      } else if (raw.startsWith('*') && raw.endsWith('*')) {
        const inner = raw.slice(1, -1);
        tokens.push(<em key={match.index} className="italic text-slate-800">{inner}</em>);
      }
      lastIdx = match.index + raw.length;
    }

    if (lastIdx < text.length) {
      tokens.push(text.substring(lastIdx));
    }

    return tokens;
  };

  // Helper to parse markdown blocks and code syntax blocks
  const renderFormattedAnswer = (text: string) => {
    const codeBlockRegex = /```([a-zA-Z]*)\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: text.substring(lastIndex, match.index),
        });
      }
      parts.push({
        type: 'code',
        lang: match[1] || 'code',
        code: match[2].trim(),
      });
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      parts.push({
        type: 'text',
        content: text.substring(lastIndex),
      });
    }

    return parts.map((part, idx) => {
      if (part.type === 'code') {
        return (
          <div key={idx} className="my-3 rounded-2xl border border-slate-800/80 bg-slate-950/90 text-emerald-300 backdrop-blur-md overflow-hidden shadow-lg">
            <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900/80 border-b border-slate-800 text-xs font-mono text-slate-300">
              <span className="flex items-center space-x-1.5 font-semibold">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <span>{part.lang}</span>
              </span>
              <button
                onClick={() => handleCopyCode(part.code || '')}
                className="flex items-center space-x-1 hover:text-white px-2 py-0.5 rounded bg-white/10 transition-colors font-sans text-[11px]"
                title="Copy code"
              >
                {copiedCode === part.code ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-400 font-semibold">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-3.5 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
              <code>{part.code}</code>
            </pre>
          </div>
        );
      }

      // Render prose / bullet points
      const lines = (part.content || '').split('\n');
      return (
        <div key={idx} className="space-y-1.5 text-slate-800 text-xs leading-relaxed font-normal">
          {lines.map((line, lIdx) => {
            if (line.startsWith('### ')) {
              return (
                <h3 key={lIdx} className="text-sm font-bold text-slate-950 mt-3 mb-1.5 flex items-center space-x-1.5">
                  <span>{line.replace('### ', '')}</span>
                </h3>
              );
            }
            if (line.startsWith('## ')) {
              return (
                <h2 key={lIdx} className="text-base font-extrabold text-slate-950 mt-3 mb-1.5">
                  {line.replace('## ', '')}
                </h2>
              );
            }
            if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
              const cleanLine = line.trim().replace(/^[-*]\s+/, '');
              return (
                <div key={lIdx} className="flex items-start space-x-2 pl-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-700 mt-1.5 shrink-0" />
                  <span className="text-slate-800">{renderInlineMarkdown(cleanLine)}</span>
                </div>
              );
            }
            if (line.trim().startsWith('1. ') || line.trim().startsWith('2. ') || line.trim().startsWith('3. ') || line.trim().startsWith('4. ')) {
              return (
                <div key={lIdx} className="font-medium text-slate-900 mt-1 pl-1">
                  {renderInlineMarkdown(line)}
                </div>
              );
            }
            return line.trim() ? (
              <p key={lIdx} className="text-slate-800">
                {renderInlineMarkdown(line)}
              </p>
            ) : null;
          })}
        </div>
      );
    });
  };

  return (
    <div className="w-full max-w-[840px] mb-2 bg-white/20 backdrop-blur-3xl border border-white/40 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] flex flex-col overflow-hidden transition-all duration-300 text-slate-900">
      
      {/* Feed Header */}
      <div className="px-5 py-2.5 border-b border-white/30 flex items-center justify-between bg-white/10">
        <div className="flex items-center space-x-2">
          <Settings className="w-4 h-4 text-slate-800" />
          <span className="text-xs font-bold tracking-wider text-slate-800 uppercase">Live Assistance Stream</span>
          {isThinking && (
            <span className="flex items-center space-x-1 text-xs text-emerald-700 font-semibold animate-pulse ml-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Analyzing...</span>
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {aiResponse && (
            <button
              onClick={handleCopyAll}
              className="text-xs text-slate-800 hover:text-slate-950 font-semibold flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-white/40 hover:bg-white/60 border border-white/40 shadow-sm transition-all"
            >
              {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedAll ? 'Copied' : 'Copy Response'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Scrollable Content */}
      <div className="p-4 max-h-[360px] overflow-y-auto space-y-3.5">
        
        {/* Screen Capture Thumbnail (if available) */}
        {screenImage && (
          <div className="relative rounded-2xl overflow-hidden border border-white/40 bg-white/35 backdrop-blur-md p-2 flex items-center justify-between shadow-sm">
            <div className="flex items-center space-x-2">
              <Eye className="w-4 h-4 text-cyan-700 ml-1.5" />
              <span className="text-xs font-bold text-slate-900">Screen Snapshot Context Attached</span>
            </div>
            <div className="flex items-center space-x-2">
              <img src={screenImage} alt="Screen capture context" className="h-9 rounded-xl object-cover border border-white/40 shadow-sm" />
              <button
                onClick={onClearScreen}
                className="p-1.5 hover:bg-white/50 text-slate-700 hover:text-slate-900 rounded-xl transition-colors"
                title="Remove image context"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Interviewer / System Speech */}
        {interviewerText && (
          <div className="p-3.5 rounded-2xl bg-white/40 border border-white/40 text-xs backdrop-blur-md shadow-sm">
            <div className="text-[10px] font-bold tracking-wider text-amber-800 mb-1 uppercase flex items-center space-x-1">
              <span>Interviewer / Context</span>
            </div>
            <p className="text-slate-900 font-medium">{renderInlineMarkdown(interviewerText)}</p>
          </div>
        )}

        {/* User Speech Transcript */}
        {transcript && (
          <div className="p-3.5 rounded-2xl bg-white/35 border border-white/40 text-xs backdrop-blur-md shadow-sm">
            <div className="text-[10px] font-bold tracking-wider text-emerald-800 mb-1 uppercase">
              <span>You / Input</span>
            </div>
            <p className="text-slate-900 font-medium">{renderInlineMarkdown(transcript)}</p>
          </div>
        )}

        {/* AI Answer Stream */}
        {aiResponse ? (
          <div className="p-4 rounded-2xl bg-white/45 border border-white/40 shadow-sm backdrop-blur-md text-slate-900 space-y-2">
            <div className="flex items-center space-x-1.5 mb-1 pb-1.5 border-b border-white/30">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold text-slate-800">Assistant Response</span>
            </div>
            {renderFormattedAnswer(aiResponse)}
          </div>
        ) : (
          !isThinking && (
            <div className="py-8 text-center text-slate-600 text-xs flex flex-col items-center justify-center space-y-1">
              <BrainCircuit className="w-8 h-8 text-slate-500 mb-1" />
              <span className="font-semibold text-slate-800">Ready for voice query or screen snapshot.</span>
              <span className="text-[11px] text-slate-600">Type in the bar below or press <kbd className="px-1.5 py-0.5 bg-white/60 border border-white/50 rounded font-semibold text-slate-800">Ctrl + Shift + Enter</kbd> to read screen.</span>
            </div>
          )
        )}

        <div ref={feedEndRef} />
      </div>

      {/* Direct Question / Follow-up Input Bar */}
      <form onSubmit={handleSubmit} className="px-4 py-2.5 bg-white/15 border-t border-white/30 flex items-center space-x-2 backdrop-blur-md">
        <div className="flex-1 flex items-center bg-white/35 border border-white/40 rounded-full px-4 py-1.5 shadow-sm focus-within:bg-white/50 focus-within:border-white/60 transition-all">
          <input
            type="text"
            value={followUp}
            onChange={(e) => setFollowUp(e.target.value)}
            placeholder="Type or paste any question, MCQ, or code to solve instantly..."
            className="app-no-drag w-full bg-transparent text-xs text-slate-900 placeholder-slate-500 focus:outline-none font-medium"
          />
        </div>
        <button
          type="submit"
          disabled={!followUp.trim() || isThinking}
          className="app-no-drag px-4 py-1.5 bg-white/65 hover:bg-white/85 active:bg-white/95 disabled:opacity-40 text-slate-900 border border-white/40 rounded-full text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all shrink-0 cursor-pointer"
        >
          <span>Solve</span>
          <Send className="w-3 h-3 text-slate-800" />
        </button>
      </form>
    </div>
  );
};

export default ResponseFeed;
