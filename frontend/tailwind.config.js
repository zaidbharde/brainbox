/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bb-bg)',
        surface: 'var(--bb-surface)',
        panel: 'var(--bb-panel)',
        elevated: 'var(--bb-elevated)',
        border: 'var(--bb-border)',
        'border-strong': 'var(--bb-border-strong)',
        foreground: 'var(--bb-text)',
        muted: 'var(--bb-muted)',
        subtle: 'var(--bb-subtle)',
        accent: '#38bdf8',
        'accent-blue': '#3b82f6',
        'accent-purple': '#a855f7',
        'accent-emerald': '#34d399',
        'accent-amber': '#fbbf24',
        'accent-rose': '#fb7185',
        accent2: '#34d399',
      },
      boxShadow: {
        panel: '0 20px 50px rgba(0, 0, 0, 0.35)',
        glow: '0 0 0 1px rgba(56, 189, 248, 0.2), 0 12px 36px rgba(56, 189, 248, 0.14)',
        'glow-purple': '0 0 0 1px rgba(168, 85, 247, 0.24), 0 12px 36px rgba(168, 85, 247, 0.16)',
        card: '0 10px 30px rgba(2, 6, 23, 0.28)',
      },
      fontFamily: {
        sans: ['"Inter"', '"Space Grotesk"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Space Grotesk"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        blink: {
          '0%, 49%': { opacity: '1' },
          '50%, 100%': { opacity: '0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.35s ease-out both',
        'slide-up': 'slide-up 0.35s cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-in-right': 'slide-in-right 0.28s cubic-bezier(0.22, 1, 0.36, 1) both',
        'pulse-soft': 'pulse-soft 2.2s ease-in-out infinite',
        blink: 'blink 1s step-end infinite',
      },
    },
  },
  plugins: [],
};
