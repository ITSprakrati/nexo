/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        canvas:    '#0A0A0A',
        surface:   '#111111',
        elevated:  '#1A1A1A',
        border:    '#252525',
        'border-bright': '#333333',
        accent:    '#F5C518',
        'accent-dim': '#C49A14',
        'accent-muted': 'rgba(245,197,24,0.08)',
        ink:       '#FFFFFF',
        muted:     '#888888',
        faint:     '#444444',
        danger:    '#EF4444',
        success:   '#22C55E',
      },
      fontFamily: {
        sans:  ['"IBM Plex Sans"', 'sans-serif'],
        mono:  ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
