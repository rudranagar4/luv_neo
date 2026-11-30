/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/renderer/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#0c0f12',
          surface: '#14181d',
          surfaceHover: '#1c2229',
          border: '#242b33',
          borderHover: '#323b47',
          text: '#f1f5f9',
          textMuted: '#94a3b8',
          textSubtle: '#64748b'
        },
        accent: {
          emerald: '#10b981',
          emeraldDark: '#059669',
          emeraldGlow: 'rgba(16, 185, 129, 0.2)',
          amber: '#f59e0b',
          rose: '#f43f5e',
          cyan: '#06b6d4'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace']
      },
      boxShadow: {
        'glow-green': '0 0 15px rgba(16, 185, 129, 0.25)',
        'floating': '0 12px 36px -6px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.08)'
      }
    },
  },
  plugins: [],
}
