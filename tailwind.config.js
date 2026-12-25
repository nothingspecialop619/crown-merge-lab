/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { lab: '#080D11', panel: '#101A21', rim: '#1F3440', mint: '#10B981', goldt: '#F59E0B' },
      fontFamily: { display: ['"Outfit"', 'system-ui', 'sans-serif'], sans: ['"Inter"', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
