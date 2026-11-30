import { contextBridge, ipcRenderer } from 'electron';
import type { ElectronAPI, AppSettings, ScreenCaptureResult } from '../types/electron.js';

const api: ElectronAPI = {
  // Window & Stealth Controls
  setContentProtection: (enable: boolean) => ipcRenderer.invoke('window:set-content-protection', enable),
  setClickThrough: (enable: boolean) => ipcRenderer.invoke('window:set-click-through', enable),
  setOverlayVisibility: (visible: boolean) => ipcRenderer.invoke('window:set-visibility', visible),
  setWindowSize: (width: number, height: number) => ipcRenderer.invoke('window:set-size', width, height),
  setWindowPosition: (x: number, y: number) => ipcRenderer.invoke('window:set-position', x, y),
  transitionToOverlay: (mode: 'interview' | 'exam') => ipcRenderer.invoke('window:transition-to-overlay', mode),
  transitionToLauncher: () => ipcRenderer.invoke('window:transition-to-launcher'),
  moveWindow: (dx: number, dy: number) => ipcRenderer.invoke('window:move', dx, dy),
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  minimizeToBubble: () => ipcRenderer.invoke('window:minimize-to-bubble'),
  restoreFromBubble: (mode: 'interview' | 'exam' | 'launcher') => ipcRenderer.invoke('window:restore-from-bubble', mode),
  closeApp: () => ipcRenderer.invoke('window:close'),

  // Screen Reading & Desktop Capture
  captureScreen: (): Promise<ScreenCaptureResult | null> => ipcRenderer.invoke('screen:capture'),
  analyzeScreenVision: (prompt: string, imageBase64?: string) =>
    ipcRenderer.invoke('ai:analyze-screen', prompt, imageBase64),
  generateTextAnswer: (prompt: string) => ipcRenderer.invoke('ai:generate-text', prompt),

  // Secure Storage & Settings
  getSettings: (): Promise<AppSettings> => ipcRenderer.invoke('settings:get'),
  saveSettings: (settings: Partial<AppSettings>) => ipcRenderer.invoke('settings:save', settings),
  setSecureApiKey: (provider: string, key: string) => ipcRenderer.invoke('settings:set-key', provider, key),
  getSecureApiKey: (provider: string) => ipcRenderer.invoke('settings:get-key', provider),

  // Audio & Hardware
  getAudioDevices: async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.filter(d => d.kind === 'audioinput' || d.kind === 'audiooutput');
    } catch {
      return [];
    }
  },

  // Event Subscriptions
  onHotkey: (callback: (action: string) => void) => {
    const handler = (_event: any, action: string) => callback(action);
    ipcRenderer.on('hotkey-trigger', handler);
    return () => ipcRenderer.removeListener('hotkey-trigger', handler);
  },

  onAudioLevels: (callback: (levels: { mic: number; system: number }) => void) => {
    const handler = (_event: any, levels: { mic: number; system: number }) => callback(levels);
    ipcRenderer.on('audio-levels-update', handler);
    return () => ipcRenderer.removeListener('audio-levels-update', handler);
  },

  onAIStreamChunk: (callback: (chunk: string) => void) => {
    const handler = (_event: any, chunk: string) => callback(chunk);
    ipcRenderer.on('ai-stream-chunk', handler);
    return () => ipcRenderer.removeListener('ai-stream-chunk', handler);
  },

  onTranscriptUpdate: (callback: (transcript: { speaker: 'user' | 'interviewer'; text: string; timestamp: number }) => void) => {
    const handler = (_event: any, transcript: any) => callback(transcript);
    ipcRenderer.on('transcript-update', handler);
    return () => ipcRenderer.removeListener('transcript-update', handler);
  },

  platform: process.platform,
  osVersion: process.getSystemVersion?.() || 'Windows 11',
};

contextBridge.exposeInMainWorld('electron', api);
