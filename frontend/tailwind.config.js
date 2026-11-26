/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f1f6fb',
          100: '#e2ecf7',
          200: '#c5d9ee',
          300: '#9bbfe0',
          400: '#6a9ecd',
          500: '#4783b8',
          600: '#35699b',
          700: '#2c557e',
          800: '#274868',
          900: '#1b3a5c',
          950: '#122842',
        },
        teal: {
          50: '#effbfa',
          100: '#d7f4f2',
          200: '#b3e9e5',
          300: '#7fd8d4',
          400: '#45bebc',
          500: '#22a3a4',
          600: '#158386',
          700: '#14696d',
          800: '#155457',
          900: '#164749',
          950: '#062a2d',
        },
        flame: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f28c28',
          600: '#e06a10',
          700: '#b9500f',
          800: '#934016',
          900: '#783816',
        },
        leaf: {
          50: '#f2fbf2',
          100: '#e0f7e0',
          200: '#c2edc4',
          300: '#92dd97',
          400: '#5dae4e',
          500: '#3f9a39',
          600: '#2f7d2c',
          700: '#286227',
          800: '#234f24',
          900: '#1e4220',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 24, 40, 0.04), 0 1px 3px rgba(16, 24, 40, 0.08)',
        float: '0 12px 32px rgba(18, 40, 66, 0.14)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pop: {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.35s ease-out both',
        pop: 'pop 0.2s ease-out both',
        slideIn: 'slideIn 0.25s ease-out both',
      },
    },
  },
  plugins: [],
};
