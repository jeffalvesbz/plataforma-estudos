/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563eb',
          foreground: '#ffffff'
        },
        success: '#22c55e',
        slate: {
          950: '#020617'
        }
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(15, 23, 42, 0.3)'
      }
    }
  },
  plugins: []
};
