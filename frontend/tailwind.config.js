/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink: { 50: '#f0f4ff', 100: '#e0e8ff', 200: '#c1d0ff', 300: '#9db5ff', 400: '#6b8fff', 500: '#3d65f5', 600: '#2448d8', 700: '#1a35af', 800: '#1a2e7a', 900: '#0f1c4d', 950: '#080e28' },
        amber: { 400: '#fbbf24', 500: '#f59e0b' },
        emerald: { 400: '#34d399', 500: '#10b981' },
        rose: { 400: '#fb7185', 500: '#f43f5e' },
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease forwards',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-in': 'slideIn 0.3s ease forwards',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(20px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        glow: { '0%': { boxShadow: '0 0 10px #3d65f540' }, '100%': { boxShadow: '0 0 30px #3d65f580' } },
        slideIn: { '0%': { opacity: 0, transform: 'translateX(-10px)' }, '100%': { opacity: 1, transform: 'translateX(0)' } },
      }
    },
  },
  plugins: [],
}
