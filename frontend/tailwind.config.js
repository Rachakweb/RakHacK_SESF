/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        hacker: {
          bg: '#050505',
          surface: '#0f0f0f',
          surface_hover: '#1a1a1a',
          border: '#222222',
          green: '#00ff41',
          green_glow: 'rgba(0, 255, 65, 0.15)',
          red: '#ff003c',
          text: '#e0e0e0',
          muted: '#888888'
        }
      },
      fontFamily: {
        mono: ['"Fira Code"', '"JetBrains Mono"', 'monospace'],
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'glow': '0 0 10px rgba(0, 255, 65, 0.2)',
        'glow-strong': '0 0 20px rgba(0, 255, 65, 0.4)',
      }
    },
  },
  plugins: [],
}
