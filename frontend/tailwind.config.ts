import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          // GrowEasy green
          50: '#effaf4',
          100: '#d8f2e2',
          500: '#1f9d63',
          600: '#16794c',
          700: '#125f3d',
          900: '#0c3d28',
        },
        accent: {
          // GrowEasy orange call-to-action
          400: '#fb9b6a',
          500: '#f97316',
          600: '#ea6a0d',
        },
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.25s ease-out',
      },
    },
  },
  plugins: [],
};

export default config;
