/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        field: { DEFAULT: '#1a472a', light: '#2d5a3f' },
      },
    },
  },
  plugins: [],
};
