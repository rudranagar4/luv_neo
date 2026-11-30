# Luv-Neo 💖

**Stealth Desktop AI Assistant & Real-Time Exam / Interview Solver**

Luv-Neo is a modern, high-performance Windows desktop AI overlay application built with **Electron + React + TypeScript + Tailwind CSS**. It features a frosted glassmorphism interface, real-time dual-channel audio capture, stealth screen capture exclusion, and instant AI problem solving powered by Gemini Vision and Multimodal models.

---

## 🌟 Key Features

- 🛡️ **Stealth Screen Protection**:
  - Utilizes Windows `SetWindowDisplayAffinity` (`WDA_EXCLUDEFROMCAPTURE` / Electron `setContentProtection(true)`).
  - Invisible to Zoom, Teams, Google Meet, Discord screen shares, and screen recordings while remaining fully visible to you.
  - Optional Click-Through mode (`setIgnoreMouseEvents`).

- 🎯 **Dual Modes: Interview & Exam Solver**:
  - **Interview Mode**: Real-time dual audio monitoring (microphone + system loopback) with live waveform meter indicators and speech-to-text context feed.
  - **Exam Solver Mode**: Instant screen capture OCR & Gemini Vision analysis for test questions, coding challenges, MCQs, and diagrams. Includes a direct query input bar with auto-solve.

- 🫧 **Collapsible Bubble Notification Mode**:
  - Minimize the entire overlay to an ultra-compact, draggable floating heart bubble on your desktop.
  - Click to expand back to the full assistant stream instantly.

- 💎 **Frosted Milky Glassmorphism UI**:
  - Multi-layer backdrop blur, ultra-clean modern typography, and retro pixel-heart identity.
  - Keyboard shortcut-driven navigation (`Ctrl+Enter` to solve, `Ctrl+Shift+Enter` to capture screen, `Ctrl+Shift+H` to toggle visibility).

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm or pnpm
- Windows 10/11

### Installation

```bash
# Clone the repository
git clone https://github.com/rudranagar4/luv_neo.git
cd luv_neo

# Install dependencies
npm install
```

### Running the App

```bash
# Compile and build assets
npm run build:all

# Launch the desktop application
npm run electron
```

---

## 🛠️ Tech Stack

- **Framework**: Electron (v33+)
- **Frontend**: React 18, TypeScript, Tailwind CSS, Lucide Icons
- **Bundler**: Vite
- **AI Engine**: Google Gemini API (Gemini 2.5 Flash / 3.5 Flash Lite)
- **Audio Pipeline**: Web Audio API & AudioWorklet PCM Framer
