/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cube: {
          bg: '#0a0d14',
          card: '#111726',
          border: '#1e293b',
          accent: '#06b6d4',
          yellow: '#facc15',
          green: '#22c55e',
          red: '#ef4444',
          blue: '#3b82f6',
          orange: '#f97316',
          white: '#f8fafc'
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      }
    },
  },
  plugins: [],
}
