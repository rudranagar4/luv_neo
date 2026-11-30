import React, { useState, useEffect } from 'react';
import { X, Key, ShieldCheck, Cpu, Sliders, Volume2, Check, Eye, EyeOff } from 'lucide-react';
import type { AppSettings } from '../../types/electron';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsUpdated: (settings: AppSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  onSettingsUpdated,
}) => {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<'ai' | 'audio' | 'stealth' | 'hotkeys'>('ai');

  useEffect(() => {
    if (isOpen && window.electron) {
      window.electron.getSettings().then((s) => {
        setSettings(s);
        window.electron.getSecureApiKey(s.llmProvider).then((k) => setApiKey(k || ''));
      });
    }
  }, [isOpen]);

  if (!isOpen || !settings) return null;

  const handleSave = async () => {
    if (!window.electron) return;

    await window.electron.saveSettings(settings);
    if (apiKey) {
      await window.electron.setSecureApiKey(settings.llmProvider, apiKey);
    }
    await window.electron.setContentProtection(settings.contentProtection);

    onSettingsUpdated(settings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4">
      <div className="w-full max-w-[620px] bg-white/40 border border-white/50 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-slate-900 select-none backdrop-blur-3xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="h-14 px-6 border-b border-white/30 flex items-center justify-between bg-white/20">
          <div className="flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-slate-800" />
            <h2 className="text-sm font-extrabold text-slate-900">Assistant Configuration</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-white/40 text-slate-700 hover:text-slate-950 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-white/30 bg-white/10 px-6 pt-2 space-x-4">
          <button
            onClick={() => setActiveTab('ai')}
            className={`pb-2.5 text-xs font-bold flex items-center space-x-1.5 border-b-2 transition-colors ${
              activeTab === 'ai' ? 'border-slate-900 text-slate-950' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>AI Model & Vision</span>
          </button>

          <button
            onClick={() => setActiveTab('stealth')}
            className={`pb-2.5 text-xs font-bold flex items-center space-x-1.5 border-b-2 transition-colors ${
              activeTab === 'stealth' ? 'border-slate-900 text-slate-950' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Stealth & Overlay</span>
          </button>

          <button
            onClick={() => setActiveTab('audio')}
            className={`pb-2.5 text-xs font-bold flex items-center space-x-1.5 border-b-2 transition-colors ${
              activeTab === 'audio' ? 'border-slate-900 text-slate-950' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Audio Pipeline</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 space-y-4 max-h-[420px] overflow-y-auto">
          
          {/* TAB 1: AI MODEL & VISION */}
          {activeTab === 'ai' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-800 mb-1.5 block">Vision LLM Provider</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['gemini', 'openai', 'anthropic'] as const).map((prov) => (
                    <button
                      key={prov}
                      onClick={() => {
                        setSettings({ ...settings, llmProvider: prov });
                        window.electron?.getSecureApiKey(prov).then(k => setApiKey(k || ''));
                      }}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold capitalize transition-all ${
                        settings.llmProvider === prov
                          ? 'bg-white/60 border-white/60 text-slate-950 shadow-sm'
                          : 'bg-white/20 border-white/30 text-slate-700 hover:bg-white/35'
                      }`}
                    >
                      {prov}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-800 mb-1.5 block">Model Identifier</label>
                <input
                  type="text"
                  value={settings.modelName}
                  onChange={(e) => setSettings({ ...settings, modelName: e.target.value })}
                  placeholder="e.g. gemini-3.5-flash-lite or gemini-flash-lite-latest"
                  className="w-full px-3.5 py-2 bg-white/35 border border-white/40 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-white/70 shadow-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                    <Key className="w-3.5 h-3.5 text-amber-600" />
                    <span>API Key (DPAPI safeStorage Encrypted)</span>
                  </label>
                </div>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder={`Enter ${settings.llmProvider} API Key`}
                    className="w-full pl-3.5 pr-10 py-2 bg-white/35 border border-white/40 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-white/70 shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
                  >
                    {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Keys are never transmitted anywhere except directly to the provider endpoint over HTTPS.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: STEALTH & OVERLAY */}
          {activeTab === 'stealth' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-slate-900/60 border border-slate-700/80 rounded-2xl flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold text-slate-200 flex items-center space-x-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Screen Share Exclusion (Stealth Mode)</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 max-w-sm">
                    Uses Windows WDA_EXCLUDEFROMCAPTURE so this overlay is never visible in Zoom, Teams, Meet, or screen recordings.
                  </p>
                </div>
                <button
                  onClick={() => setSettings({ ...settings, contentProtection: !settings.contentProtection })}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors ${settings.contentProtection ? 'bg-emerald-600' : 'bg-slate-700'}`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white transition-transform ${settings.contentProtection ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-300">Overlay Opacity</label>
                  <span className="font-mono text-xs text-emerald-400">{Math.round(settings.overlayOpacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.4"
                  max="1.0"
                  step="0.05"
                  value={settings.overlayOpacity}
                  onChange={(e) => setSettings({ ...settings, overlayOpacity: parseFloat(e.target.value) })}
                  className="w-full accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl space-y-1 text-xs text-slate-400">
                <p className="font-semibold text-slate-300">Global Shortcuts:</p>
                <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
                  <div><span className="text-slate-500">Toggle Hide/Show:</span> Ctrl+Shift+H</div>
                  <div><span className="text-slate-500">Read Screen:</span> Ctrl+Shift+Enter</div>
                  <div><span className="text-slate-500">Answer:</span> Ctrl+Enter</div>
                  <div><span className="text-slate-500">Follow-up Chat:</span> Ctrl+Shift+-</div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: AUDIO */}
          {activeTab === 'audio' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Microphone Input</label>
                <select className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500">
                  <option value="default">Default System Microphone</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1.5 block">System Audio Loopback</label>
                <select className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500">
                  <option value="default">Stereo Mix / WASAPI Loopback (Active)</option>
                </select>
              </div>

              <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl text-xs text-slate-400">
                Dual audio pipeline samples at 16kHz with 10ms frame chunking via AudioWorklet.
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/40 flex items-center justify-between">
          <div className="text-xs text-emerald-400 flex items-center space-x-1">
            {isSaved && (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Settings saved securely!</span>
              </>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl border border-slate-700 text-xs font-medium hover:bg-slate-800 text-slate-300"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
            >
              Save Changes
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
