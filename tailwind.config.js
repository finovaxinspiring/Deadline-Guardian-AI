/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Halloween color palette
        haunt: {
          bg: '#0f0a1e',
          card: '#1a1230',
          cardHover: '#211645',
          border: '#2d1f52',
          borderLight: '#3d2d6a',
        },
        spook: {
          orange: '#ff6600',
          orangeLight: '#ff8c00',
          orangeGlow: '#ff4500',
          purple: '#6b21a8',
          purpleLight: '#7c3aed',
          purpleGlow: '#a855f7',
        },
        ghost: {
          white: '#f0e6ff',
          muted: '#b8a3d9',
          dim: '#7a6a99',
        },
        blood: '#f87171',
        pumpkin: '#fb923c',
        cauldron: '#4ade80',
        moonbeam: '#facc15',
      },
      fontFamily: {
        spooky: ['"Creepster"', '"Fira Sans"', 'sans-serif'],
        body: ['"Inter"', '"system-ui"', 'sans-serif'],
      },
      boxShadow: {
        'glow-orange': '0 0 20px rgba(255, 102, 0, 0.4)',
        'glow-purple': '0 0 20px rgba(168, 85, 247, 0.4)',
        'glow-red': '0 0 20px rgba(248, 113, 113, 0.4)',
        'glow-green': '0 0 20px rgba(74, 222, 128, 0.3)',
        'glow-yellow': '0 0 20px rgba(250, 204, 21, 0.3)',
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.5), 0 2px 4px -1px rgba(0, 0, 0, 0.3)',
        'card-hover': '0 10px 25px -3px rgba(0, 0, 0, 0.6), 0 4px 6px -2px rgba(0, 0, 0, 0.4)',
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'flicker': 'flicker 1.5s ease-in-out infinite',
        'slide-in': 'slide-in 0.3s ease-out',
        'fade-in': 'fade-in 0.3s ease-out',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'flicker': {
          '0%, 100%': { opacity: '1' },
          '25%': { opacity: '0.9' },
          '50%': { opacity: '0.95' },
          '75%': { opacity: '0.85' },
        },
        'slide-in': {
          from: { transform: 'translateY(-10px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
