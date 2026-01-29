import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Montserrat"', 'system-ui', 'sans-serif'],
        sans: ['"Montserrat"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#0a0a0a',
        panel: '#121212',
        panel2: '#1a1a1a',
        border: '#2a2a2a',
        muted: '#b5b5b5',
        accent: '#FF8000',
        accent2: '#FFB26B',
        success: '#2bd576',
        danger: '#ff6b6b',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(255,128,0,0.35), 0 18px 50px rgba(0,0,0,0.6)',
        panel: '0 18px 50px rgba(0,0,0,0.55)',
      },
      borderRadius: {
        xl: '16px',
        '2xl': '20px',
      },
    },
  },
  plugins: [],
} satisfies Config
