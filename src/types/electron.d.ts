export interface AppSettings {
  llmProvider: 'openai' | 'gemini' | 'anthropic' | 'custom';
  modelName: string;
  customEndpoint?: string;
  contentProtection: boolean;
  clickThrough: boolean;
  overlayOpacity: number;
  autoAnswer: boolean;
  activeMode: 'launcher' | 'interview' | 'exam';
  micDeviceId?: string;
  loopbackDeviceId?: string;
  hotkeys: {
    toggleOverlay: string;
    answer: string;
    readScreen: string;
    chat: string;
    clear: string;
    toggleClickThrough: string;
  };
}

export interface ScreenCaptureResult {
  imageBase64: string;
  width: number;
  height: number;
  sourceId: string;
}

export interface ElectronAPI {
  // Window & Stealth Controls
  setContentProtection: (enable: boolean) => Promise<boolean>;
  setClickThrough: (enable: boolean) => Promise<boolean>;
  setOverlayVisibility: (visible: boolean) => Promise<boolean>;
  setWindowSize: (width: number, height: number) => Promise<void>;
  setWindowPosition: (x: number, y: number) => Promise<void>;
  transitionToOverlay: (mode: 'interview' | 'exam') => Promise<void>;
  transitionToLauncher: () => Promise<void>;
  moveWindow: (dx: number, dy: number) => Promise<void>;
  minimizeWindow: () => Promise<void>;
  minimizeToBubble: () => Promise<void>;
  restoreFromBubble: (mode: 'interview' | 'exam' | 'launcher') => Promise<void>;
  closeApp: () => Promise<void>;

  // Screen Reading & Desktop Capture
  captureScreen: () => Promise<ScreenCaptureResult | null>;
  analyzeScreenVision: (prompt: string, imageBase64?: string) => Promise<{ answer: string; codeBlocks?: string[] }>;
  generateTextAnswer: (prompt: string) => Promise<{ answer: string }>;

  // Secure Storage & Settings
  getSettings: () => Promise<AppSettings>;
  saveSettings: (settings: Partial<AppSettings>) => Promise<boolean>;
  setSecureApiKey: (provider: string, key: string) => Promise<boolean>;
  getSecureApiKey: (provider: string) => Promise<string>;

  // Audio & Hardware
  getAudioDevices: () => Promise<MediaDeviceInfo[]>;

  // Event Listeners
  onHotkey: (callback: (action: string) => void) => () => void;
  onAudioLevels: (callback: (levels: { mic: number; system: number }) => void) => () => void;
  onAIStreamChunk: (callback: (chunk: string) => void) => () => void;
  onTranscriptUpdate: (callback: (transcript: { speaker: 'user' | 'interviewer'; text: string; timestamp: number }) => void) => () => void;

  // Platform info
  platform: string;
  osVersion: string;
}

declare global {
  interface Window {
    electron: ElectronAPI;
  }
}
