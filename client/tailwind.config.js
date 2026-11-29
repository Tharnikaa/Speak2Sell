/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        turmeric: {
          DEFAULT: '#F4B400',
          50: '#FFFDE7',
          100: '#FFF9C4',
          200: '#FFF59D',
          300: '#FFF176',
          400: '#FFEE58',
          500: '#F4B400',
          600: '#E0A000',
          700: '#C68A00',
          800: '#A36E00',
          900: '#7A5000',
        },
        leaf: {
          DEFAULT: '#2E7D32',
          50: '#E8F5E9',
          100: '#C8E6C9',
          200: '#A5D6A7',
          300: '#81C784',
          400: '#66BB6A',
          500: '#2E7D32',
          600: '#256628',
          700: '#1D501F',
          800: '#153A17',
          900: '#0E270F',
        },
        cream: {
          50: '#FFFDF9',
          100: '#FAF7F2',
          200: '#F4EEE5',
          300: '#EDE4D6',
        },
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
