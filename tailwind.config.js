/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          400: '#FCD34D',
          500: '#F59E0B',
          600: '#D97706',
        },
        diamond: {
          100: '#E0F2FE',
          200: '#BAE6FD',
        }
      }
    },
  },
  plugins: [],
}
