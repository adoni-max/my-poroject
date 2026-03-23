/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#f8faf9',
        surface: {
          'container-low': '#f2f4f3',
          'container-highest': '#e1e3e2',
          'container-lowest': '#ffffff',
          'tint': '#0f5238',
        },
        on: {
          surface: '#191c1c',
          'secondary-fixed-variant': '#0b3b27',
        },
        primary: {
          DEFAULT: '#0f5238',
          container: '#2d6a4f',
        },
        secondary: {
          container: '#94e1aa',
          fixed: '#b2ecbd',
        },
        tertiary: {
          DEFAULT: '#8B5A2B',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-manrope)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        ambient: '0 24px 24px -4px rgba(25, 28, 28, 0.04)',
      },
      borderRadius: {
        md: '0.75rem',
        xl: '1.5rem',
      },
      animation: {
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(85, 140, 90, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(85, 140, 90, 0.6)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
}
