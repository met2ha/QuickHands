/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#e6f4f0',
          100: '#c0e4d8',
          200: '#96d2be',
          300: '#6cbfa4',
          400: '#4db292',
          500: '#0B6B4F',
          600: '#0a5f46',
          700: '#08503b',
          800: '#064230',
          900: '#043525',
        },
        secondary: '#1F8A70',
        dark: '#1C1C1C',
        muted: '#6B7280',
        background: '#F5F7F6',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}