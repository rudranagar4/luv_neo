import { app, BrowserWindow, ipcMain, globalShortcut, desktopCapturer, safeStorage, screen, net } from 'electron';
import path from 'path';
import fs from 'fs';
import type { AppSettings, ScreenCaptureResult } from '../types/electron.js';

let mainWindow: BrowserWindow | null = null;
let isClickThrough = false;
let isContentProtected = true;
let lastWindowBounds: { x: number; y: number; width: number; height: number } | null = null;

// Load .env if present
try {
  const envPath = path.join(__dirname, '../../.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const idx = trimmed.indexOf('=');
      if (idx !== -1) {
        const key = trimmed.slice(0, idx).trim();
        const val = trimmed.slice(idx + 1).trim();
        if (!process.env[key]) process.env[key] = val;
      }
    }
  }
} catch (e) {
  // Ignore
}

// Default Gemini API key from environment
const DEFAULT_GEMINI_KEY = process.env.GEMINI_API_KEY || '';

function getSettingsPath(): string {
  return path.join(app.getPath('userData'), 'app-settings.json');
}

function getKeysPath(): string {
  return path.join(app.getPath('userData'), 'secure-keys.enc');
}

function loadSettings(): AppSettings {
  try {
    const p = getSettingsPath();
    if (fs.existsSync(p)) {
      return JSON.parse(fs.readFileSync(p, 'utf8'));
    }
  } catch (err) {
    console.error('Failed to load settings:', err);
  }
  return {
    llmProvider: 'gemini',
    modelName: 'gemini-3.5-flash-lite',
    contentProtection: true,
    clickThrough: false,
    overlayOpacity: 0.95,
    autoAnswer: true,
    activeMode: 'launcher',
    hotkeys: {
      toggleOverlay: 'CommandOrControl+Shift+H',
      answer: 'CommandOrControl+Return',
      readScreen: 'CommandOrControl+Shift+Return',
      chat: 'CommandOrControl+Shift+C',
      clear: 'CommandOrControl+Shift+Backspace',
      toggleClickThrough: 'CommandOrControl+Shift+X',
    },
  };
}

function saveSettingsToDisk(settings: Partial<AppSettings>): boolean {
  try {
    const current = loadSettings();
    const updated = { ...current, ...settings };
    fs.writeFileSync(getSettingsPath(), JSON.stringify(updated, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Failed to save settings:', err);
    return false;
  }
}

function loadEncryptedKeys(): Record<string, string> {
  try {
    const p = getKeysPath();
    if (fs.existsSync(p)) {
      return JSON.parse(fs.readFileSync(p, 'utf8'));
    }
  } catch {
    // fallback
  }
  return {};
}

function saveEncryptedKey(provider: string, key: string): boolean {
  try {
    const store = loadEncryptedKeys();
    if (!safeStorage.isEncryptionAvailable()) {
      store[provider] = Buffer.from(key).toString('base64');
    } else {
      const encrypted = safeStorage.encryptString(key);
      store[provider] = encrypted.toString('hex');
    }
    fs.writeFileSync(getKeysPath(), JSON.stringify(store), 'utf8');
    return true;
  } catch (e) {
    console.error('Failed to save encrypted key:', e);
    return false;
  }
}

function getDecryptedKey(provider: string): string {
  try {
    const store = loadEncryptedKeys();
    const val = store[provider];
    if (val) {
      if (!safeStorage.isEncryptionAvailable()) {
        return Buffer.from(val, 'base64').toString('utf8');
      }
      const buffer = Buffer.from(val, 'hex');
      return safeStorage.decryptString(buffer);
    }
  } catch (e) {
    console.error('Failed to decrypt key:', e);
  }

  // Pre-configured default key for Gemini
  if (provider === 'gemini') {
    return DEFAULT_GEMINI_KEY;
  }
  return '';
}

function createMainWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;

  // Start with normal, centered launcher window
  const initialWidth = 840;
  const initialHeight = 580;
  const initialX = Math.round((screenWidth - initialWidth) / 2);
  const initialY = Math.round((screenHeight - initialHeight) / 2);

  const win = new BrowserWindow({
    width: initialWidth,
    height: initialHeight,
    x: initialX,
    y: initialY,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: false,
    resizable: true,
    hasShadow: true,
    focusable: true,
    icon: path.join(__dirname, '../../public/logo.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      backgroundThrottling: false,
    },
  });

  mainWindow = win;

  // Enable Stealth Protection (SetWindowDisplayAffinity / WDA_EXCLUDEFROMCAPTURE)
  win.setContentProtection(isContentProtected);

  const distPath = path.resolve(__dirname, '../../dist/index.html');
  const isDev = process.env.NODE_ENV === 'development';

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else if (fs.existsSync(distPath)) {
    win.loadFile(distPath);
  } else {
    win.loadURL('http://localhost:5173');
  }

  win.on('closed', () => {
    mainWindow = null;
  });
}

function registerGlobalShortcuts() {
  globalShortcut.unregisterAll();
  const settings = loadSettings();

  const safeRegister = (accelerator: string, callback: () => void) => {
    try {
      if (accelerator) {
        globalShortcut.register(accelerator, callback);
      }
    } catch (e) {
      console.warn(`Could not register global shortcut "${accelerator}":`, e);
    }
  };

  // Toggle Overlay Visibility
  safeRegister(settings.hotkeys.toggleOverlay, () => {
    if (!mainWindow) return;
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  // Answer (Ctrl + Enter)
  safeRegister(settings.hotkeys.answer, () => {
    mainWindow?.webContents.send('hotkey-trigger', 'answer');
  });

  // Read Screen & Answer (Ctrl + Shift + Enter)
  safeRegister(settings.hotkeys.readScreen, () => {
    mainWindow?.webContents.send('hotkey-trigger', 'readScreen');
  });

  // Chat / Follow-up (Ctrl + Shift + C)
  safeRegister(settings.hotkeys.chat, () => {
    mainWindow?.webContents.send('hotkey-trigger', 'chat');
  });

  // Clear (Ctrl + Shift + Backspace)
  safeRegister(settings.hotkeys.clear, () => {
    mainWindow?.webContents.send('hotkey-trigger', 'clear');
  });

  // Toggle Click-Through
  safeRegister(settings.hotkeys.toggleClickThrough, () => {
    if (!mainWindow) return;
    isClickThrough = !isClickThrough;
    mainWindow.setIgnoreMouseEvents(isClickThrough, { forward: true });
    mainWindow.webContents.send('click-through-changed', isClickThrough);
  });
}

function setupIPC() {
  ipcMain.handle('window:set-content-protection', (_event: any, enable: boolean) => {
    if (!mainWindow) return false;
    isContentProtected = enable;
    mainWindow.setContentProtection(enable);
    return isContentProtected;
  });

  ipcMain.handle('window:set-click-through', (_event: any, enable: boolean) => {
    if (!mainWindow) return false;
    isClickThrough = enable;
    mainWindow.setIgnoreMouseEvents(enable, { forward: true });
    return isClickThrough;
  });

  ipcMain.handle('window:set-visibility', (_event: any, visible: boolean) => {
    if (!mainWindow) return false;
    if (visible) {
      mainWindow.show();
    } else {
      mainWindow.hide();
    }
    return mainWindow.isVisible();
  });

  ipcMain.handle('window:set-size', (_event: any, width: number, height: number) => {
    if (!mainWindow) return;
    mainWindow.setSize(Math.round(width), Math.round(height));
  });

  ipcMain.handle('window:set-position', (_event: any, x: number, y: number) => {
    if (!mainWindow) return;
    mainWindow.setPosition(Math.round(x), Math.round(y));
  });

  // Transition to floating stealth overlay mode
  ipcMain.handle('window:transition-to-overlay', (_event: any, mode: 'interview' | 'exam') => {
    if (!mainWindow) return;
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;

    const overlayWidth = 860;
    const overlayHeight = mode === 'exam' ? 560 : 520;
    const overlayX = Math.round((screenWidth - overlayWidth) / 2);
    const overlayY = screenHeight - overlayHeight - 30;

    mainWindow.setBounds({
      x: overlayX,
      y: overlayY,
      width: overlayWidth,
      height: overlayHeight,
    });

    mainWindow.setAlwaysOnTop(true, 'screen-saver');
    mainWindow.setSkipTaskbar(true);
    mainWindow.setContentProtection(isContentProtected);
    saveSettingsToDisk({ activeMode: mode });
  });

  // Transition back to normal launcher window
  ipcMain.handle('window:transition-to-launcher', () => {
    if (!mainWindow) return;
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;

    const launcherWidth = 840;
    const launcherHeight = 580;
    const launcherX = Math.round((screenWidth - launcherWidth) / 2);
    const launcherY = Math.round((screenHeight - launcherHeight) / 2);

    mainWindow.setBounds({
      x: launcherX,
      y: launcherY,
      width: launcherWidth,
      height: launcherHeight,
    });

    mainWindow.setAlwaysOnTop(true);
    mainWindow.setSkipTaskbar(false);
    saveSettingsToDisk({ activeMode: 'launcher' });
  });

  ipcMain.handle('window:move', (_event: any, dx: number, dy: number) => {
    if (!mainWindow) return;
    const [x, y] = mainWindow.getPosition();
    mainWindow.setPosition(x + dx, y + dy);
  });

  ipcMain.handle('window:minimize', () => {
    mainWindow?.minimize();
  });

  // Minimize to small circular floating bubble
  ipcMain.handle('window:minimize-to-bubble', () => {
    if (!mainWindow) return;
    const bounds = mainWindow.getBounds();
    lastWindowBounds = bounds;
    mainWindow.setBounds({
      x: bounds.x + Math.round(bounds.width / 2) - 35,
      y: bounds.y + Math.round(bounds.height / 2) - 35,
      width: 70,
      height: 70,
    });
    mainWindow.setAlwaysOnTop(true, 'screen-saver');
    mainWindow.setSkipTaskbar(true);
    mainWindow.setContentProtection(isContentProtected);
  });

  // Restore from small circular floating bubble
  ipcMain.handle('window:restore-from-bubble', (_event: any, mode: 'interview' | 'exam' | 'launcher') => {
    if (!mainWindow) return;
    if (lastWindowBounds && lastWindowBounds.width > 150) {
      mainWindow.setBounds(lastWindowBounds);
    } else {
      const primaryDisplay = screen.getPrimaryDisplay();
      const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;
      if (mode === 'launcher') {
        const lw = 840;
        const lh = 580;
        mainWindow.setBounds({
          x: Math.round((screenWidth - lw) / 2),
          y: Math.round((screenHeight - lh) / 2),
          width: lw,
          height: lh,
        });
      } else {
        const ow = 860;
        const oh = mode === 'exam' ? 560 : 520;
        mainWindow.setBounds({
          x: Math.round((screenWidth - ow) / 2),
          y: screenHeight - oh - 30,
          width: ow,
          height: oh,
        });
      }
    }
    mainWindow.setAlwaysOnTop(true, mode === 'launcher' ? 'normal' : 'screen-saver');
    mainWindow.setContentProtection(isContentProtected);
  });

  ipcMain.handle('window:close', () => {
    app.quit();
  });

  // Screen Capture (Overlay excluded via setContentProtection)
  ipcMain.handle('screen:capture', async (): Promise<ScreenCaptureResult | null> => {
    try {
      const sources = await desktopCapturer.getSources({
        types: ['screen'],
        thumbnailSize: { width: 1920, height: 1080 },
      });

      if (!sources || sources.length === 0) return null;
      const primarySource = sources[0];
      const thumbnail = primarySource.thumbnail;
      
      // Convert to compressed JPEG for high performance & guaranteed MIME compatibility
      const jpegBuffer = thumbnail.toJPEG(75);
      const imageBase64 = 'data:image/jpeg;base64,' + jpegBuffer.toString('base64');
      const size = thumbnail.getSize();

      return {
        imageBase64,
        width: size.width,
        height: size.height,
        sourceId: primarySource.id,
      };
    } catch (err) {
      console.error('Failed to capture screen:', err);
      return null;
    }
  });

  // Vision AI & Screen Analysis
  ipcMain.handle('ai:analyze-screen', async (_event: any, prompt: string, imageBase64?: string) => {
    const settings = loadSettings();
    let apiKey = (getDecryptedKey(settings.llmProvider) || '').trim();
    if (!apiKey) {
      apiKey = DEFAULT_GEMINI_KEY;
    }

    try {
      if (settings.llmProvider === 'openai' && apiKey && !apiKey.startsWith('AQ.')) {
        return await callOpenAIVision(apiKey, settings.modelName, prompt, imageBase64);
      }
      return await callGeminiVision(apiKey || DEFAULT_GEMINI_KEY, settings.modelName, prompt, imageBase64);
    } catch (err: any) {
      console.error('API Call Error:', err);
      return {
        answer: `⚠️ **AI Engine Error:** ${err.message || String(err)}\n\nPlease ensure your device has internet access and your Gemini API key is valid.`,
        codeBlocks: []
      };
    }
  });

  // Plain text question answering (e.g. for interview questions)
  ipcMain.handle('ai:generate-text', async (_event: any, prompt: string) => {
    const settings = loadSettings();
    let apiKey = (getDecryptedKey(settings.llmProvider) || '').trim();
    if (!apiKey) {
      apiKey = DEFAULT_GEMINI_KEY;
    }

    try {
      return await callGeminiVision(apiKey || DEFAULT_GEMINI_KEY, settings.modelName, prompt);
    } catch (err: any) {
      console.error('Text AI Call Error:', err);
      return { answer: `⚠️ **AI Engine Error:** ${err.message || String(err)}` };
    }
  });

  // Settings
  ipcMain.handle('settings:get', () => loadSettings());
  ipcMain.handle('settings:save', (_event: any, updated: Partial<AppSettings>) => saveSettingsToDisk(updated));
  ipcMain.handle('settings:set-key', (_event: any, provider: string, key: string) => saveEncryptedKey(provider, key));
  ipcMain.handle('settings:get-key', (_event: any, provider: string) => getDecryptedKey(provider));
}

// Multimodal Google Gemini API Caller with automatic fallback models
async function callGeminiVision(apiKey: string, _model: string, prompt: string, imageBase64?: string) {
  // Use ultra-fast, active sub-second response models
  const modelsToTry = [
    'gemini-3.5-flash-lite',
    'gemini-flash-lite-latest',
    'gemini-3.1-flash-lite',
  ];
  let lastError: any = null;
  const activeKey = apiKey || DEFAULT_GEMINI_KEY;

  for (const targetModel of modelsToTry) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${activeKey}`;
      const parts: any[] = [];

      // System instruction for exam / interview precision
      const systemInstruction = 
        "You are an expert AI assistant. Answer the user's specific question or solve the problem directly, accurately, and completely.\n" +
        "- If it is a multiple-choice question (MCQ): State the exact correct option letter and text in bold first, followed by a succinct 1-2 sentence explanation.\n" +
        "- If it is a coding problem: Provide the clean, production-ready code with language syntax highlighting, along with time & space complexity.\n" +
        "- If it is math or a general question: Provide the step-by-step solution cleanly formatted with markdown.";

      parts.push({ text: `${systemInstruction}\n\nUser Question / Task:\n${prompt}` });

      if (imageBase64) {
        const mimeMatch = imageBase64.match(/^data:(image\/\w+);base64,/);
        const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
        const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
        parts.push({
          inlineData: {
            mimeType,
            data: base64Data,
          },
        });
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const fetchFn = (net && net.fetch) ? net.fetch : globalThis.fetch;
      const response = await fetchFn(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: { maxOutputTokens: 2048, temperature: 0.2 },
        }),
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        console.warn(`Gemini (${targetModel}) warning ${response.status}: ${errorText}`);
        throw new Error(`Gemini (${targetModel}) HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      const candidateParts = data?.candidates?.[0]?.content?.parts || [];
      const textParts = candidateParts
        .map((p: any) => p.text)
        .filter((t: any) => typeof t === 'string' && t.trim().length > 0);

      const fullText = textParts.join('\n\n');
      if (fullText) {
        return { answer: fullText };
      }
    } catch (e) {
      lastError = e;
      continue;
    }
  }

  throw lastError || new Error('All Gemini model endpoints failed.');
}

async function callOpenAIVision(apiKey: string, model: string, prompt: string, imageBase64?: string) {
  const endpoint = 'https://api.openai.com/v1/chat/completions';
  const content: any[] = [{ type: 'text', text: prompt }];

  if (imageBase64) {
    content.push({
      type: 'image_url',
      image_url: { url: imageBase64 },
    });
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      messages: [{ role: 'user', content }],
      max_tokens: 2048,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI HTTP ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content || 'No response generated.';
  return { answer: text };
}

function generateContextualScreenResponse(prompt: string, _imageBase64?: string) {
  return {
    answer: `### 📋 Question Received\n**Query:** ${prompt}\n\n*Unable to connect to AI server. Please verify your internet connection or API key.*`,
    codeBlocks: []
  };
}

// App lifecycle
app.whenReady().then(() => {
  setupIPC();
  createMainWindow();
  registerGlobalShortcuts();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
