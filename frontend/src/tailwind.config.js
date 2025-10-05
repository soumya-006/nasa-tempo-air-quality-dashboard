/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-blue': '#1a73e8',
        'brand-green': '#1e8e3e',
        'brand-yellow': '#fbbc04',
        'brand-orange': '#e37400',
        'brand-red': '#d93025',
        'brand-purple': '#9333ea',
      }
    },
  },
  plugins: [],
}
