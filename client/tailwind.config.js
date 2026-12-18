/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef4fa',
          100: '#d8e5f2',
          200: '#b3cce4',
          300: '#82aad0',
          400: '#4e83b8',
          500: '#2d639b',
          600: '#1d4b7d',
          700: '#153a63',
          800: '#0f2942',
          900: '#0a1d30',
          950: '#06121f'
        },
        civic: {
          bg: '#f4f6f9',
          surface: '#ffffff',
          border: '#e2e8f0',
          muted: '#64748b',
          ink: '#0f172a',
          teal: '#0d9488',
          tealDark: '#0f766e',
          tealLight: '#ccfbf1'
        }
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Devanagari', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
