/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#83ff2b', dark: '#64d91f', dim: '#5a9e2c' },
        ink: { DEFAULT: '#0a0a0a', card: '#141414', card2: '#1c1c1c', border: '#262626' },
        text: { DEFAULT: '#f0f0f0', muted: '#8b8b8b' },
        success: '#2ecc71',
        danger: '#e74c3c',
        warning: '#f39c12',
        info: '#3498db',
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'sans-serif'],
        body: ['"Outfit"', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 8px 30px rgba(131,255,43,0.18)',
        card: '0 8px 32px rgba(0,0,0,0.4)',
      },
      backgroundImage: {
        'grid-fade': 'radial-gradient(ellipse 60% 60% at 20% 0%, rgba(131,255,43,0.10), transparent 70%)',
      },
      keyframes: {
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
      },
      animation: {
        marquee: 'marquee 28s linear infinite',
      },
    },
  },
  plugins: [],
};
