/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F6F1E7',
        beige: '#E3DACB',
        taupe: '#8C8272',
        ink: '#1A1612',
        brick: '#B3261E',
        gold: '#D4A24C',
      },
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        serif: ['"Instrument Serif"', '"Playfair Display"', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        boutique: '0 14px 36px -12px rgba(26, 22, 18, 0.16), 0 4px 12px -4px rgba(26, 22, 18, 0.08)',
        'boutique-hover': '0 24px 48px -12px rgba(26, 22, 18, 0.28), 0 8px 20px -6px rgba(26, 22, 18, 0.14)',
        pill: '0 8px 32px -4px rgba(26, 22, 18, 0.18)',
      },
    },
  },
  plugins: [],
};
