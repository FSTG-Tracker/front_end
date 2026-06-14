/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#eef1f8',
          100: '#d5ddf0',
          200: '#adbae1',
          300: '#7e92ce',
          400: '#5670bb',
          500: '#3656a8',
          600: '#1e3f94',
          700: '#1B2B5E',
          800: '#152249',
          900: '#0f1a38',
        },
        uca: {
          50:  '#fdf4ef',
          100: '#fae4d4',
          200: '#f4c4a0',
          300: '#ec9d6a',
          400: '#e07c3e',
          500: '#c4601e',
          600: '#9B4520',
          700: '#7a351a',
          800: '#5e2814',
          900: '#3e1a0d',
        },
        success: { 500: '#10B981' },
        warning: { 500: '#F59E0B' },
        danger:  { 500: '#EF4444' },
        background: { DEFAULT: '#F8FAFC' },
        dark: { DEFAULT: '#0F172A' },
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
