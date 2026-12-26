/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Neutral surfaces stay quiet so the cube stickers carry the colour.
        page: '#0b0d11',
        surface: '#12151b',
        raised: '#1b2029',
        line: '#252b36',
        'line-strong': '#3a4352',
        ink: '#eceff4',
        muted: '#a9b2c0',
        faint: '#808a9a',
        // One accent for actions and selection.
        accent: '#4cc2f0',
        'accent-hover': '#7ad3f6',
        'on-accent': '#04161f',
        // Status only: mastered/on target, learning/warning, wrong/destructive.
        good: '#3ecf8e',
        warn: '#f5b83d',
        bad: '#f2706b',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
}
