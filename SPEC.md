# Luv-Neo (Parakeet AI) - Desktop AI Assistant Specification

## 1. Overview
Luv-Neo is a high-performance Windows desktop AI assistant built with **Electron, React, TypeScript, and Tailwind CSS**. It features a stealth floating overlay that is completely excluded from screen recordings and screen shares (via Windows `SetWindowDisplayAffinity` / Electron `setContentProtection(true)`), dual-channel real-time audio capture (microphone + loopback audio) with PCM framing, desktop screen capture for contextual Vision Q&A, and a sleek dark aesthetic modeled directly from the reference interface and screenshots.

---

## 2. Core Architecture & Modules

### 2.1 Stealth Floating Overlay (`BrowserWindow`)
- **Properties**:
  - `frame: false`, `transparent: true`, `alwaysOnTop: true`, `skipTaskbar: true`
  - `hasShadow: false`, `resizable: true`
  - `win.setContentProtection(true)`:
    - Excludes the overlay window from all Windows display captures (`WDA_EXCLUDEFROMCAPTURE`), making it invisible on Zoom, Microsoft Teams, Google Meet, OBS, Discord, and Discord screen shares, while remaining visible locally to the user.
- **Interactions**:
  - Click-through toggle via `win.setIgnoreMouseEvents(ignore, { forward: true })`
  - Interactive window dragging via custom IPC / CSS `-webkit-app-region: drag`
  - Focusable management so background work and typing does not steal window focus

### 2.2 Global Hotkeys (`globalShortcut`)
- `Ctrl+Shift+H`: Toggle overlay visibility (Hide / Show)
- `Ctrl+Enter`: Trigger AI Answer from live audio transcript
- `Ctrl+Shift+Enter`: Read screen (Capture display + Vision AI analysis)
- `Ctrl+Shift+_`: Open inline Chat / Follow-up Q&A
- `Ctrl+Shift+Backspace`: Clear active transcript & response
- `Ctrl+Shift+X`: Toggle Click-through mode (ignore mouse events)

### 2.3 Real-Time Audio Pipeline
- **Audio Worklet (`pcm-framer.worklet.ts`)**:
  - Slices incoming microphone and loopback audio streams into uniform 10ms–20ms PCM chunks (16kHz, 16-bit / 32-bit Float).
  - Posts zero-copy transferred ArrayBuffers to renderer port.
- **Audio Monitor (`mic-monitor-worker.ts`)**:
  - Calculates real-time audio volume (RMS / dB) for microphone and system loopback.
  - Feeds animated waveform / equalizer meters in the floating toolbar.
- **Dual Capture Support**:
  - Microphone input via Web Audio API (`navigator.mediaDevices.getUserMedia`).
  - System loopback audio capture via Electron `desktopCapturer` audio stream or WASAPI loopback.

### 2.4 Screen Reading & Vision Q&A Pipeline
- **Capture**:
  - Triggered by toolbar button or `Ctrl+Shift+Enter`.
  - Captures display using `desktopCapturer.getSources({ types: ['screen'] })`.
  - Because `setContentProtection(true)` is enabled on the overlay, the overlay itself does **NOT** appear in the screenshot!
- **Analysis**:
  - Local OCR option (via `tesseract.js` or fast regex parsing).
  - Multimodal Vision LLM streaming:
    - Formats screenshot (Base64 JPEG/PNG) + user prompt.
    - Connects to OpenAI (GPT-4o, GPT-4o-mini), Google Gemini (Gemini 2.5 Flash, 1.5 Pro), Anthropic (Claude 3.5 Sonnet), or Custom OpenAI-compatible endpoints.
  - Streaming output rendered directly into the floating transcript / response feed with Markdown formatting and syntax-highlighted code blocks.
- **Secure Key Storage**:
  - API keys are encrypted at rest using Electron's `safeStorage` API (Windows DPAPI).

### 2.5 User Interface Architecture (React + Tailwind CSS)
1. **Compact Floating Toolbar (Image 6)**:
   - Green waveform status pill ("Listening...", "Thinking...", "Screen-Protected 🛡️", "Idle")
   - "Auto Answer On" indicator badge
   - Audio input meters with status dots (Mic & System audio)
   - Quick action buttons with keyboard shortcut badges:
     - `[Answer Ctrl ↵]`
     - `[Screenshot Ctrl ⇧ ↵]`
     - `[Chat Ctrl ⇧ _]`
     - `[Clear Ctrl ⇧ ⌫]`
   - Drag handle, session timer (`09:13 (Free)`), expand toggle, and red `[Exit]` button.
2. **Expanded Feed / Response View**:
   - Slides smoothly above/below the toolbar.
   - Shows live audio transcription, captured screen thumbnail, AI response stream with copy button, and follow-up question input.
3. **Dashboard & Session Manager (Images 1, 2, 3, 5)**:
   - Parakeet branding, parrot icon.
   - Sessions list ("Active sessions", "Past sessions", "Create session" green button).
   - "Create session" modal: Session Type (Interview, Regular, Mock), job post link, company, job description, resume context.
   - Resumes & Documents manager view.
   - Profile popover with private mode, meeting detection, zoom level, and dark/light theme toggle.
4. **Settings Modal**:
   - LLM Provider & Model selector (OpenAI, Gemini, Anthropic, Custom).
   - API Key input (stored securely via `safeStorage`).
   - Audio device dropdowns (Microphone & Loopback).
   - Stealth content protection toggle.
   - Global hotkey customizer & overlay opacity slider.
