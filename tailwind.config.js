/** @type {import('tailwindcss').Config} */
// Theme: dark navy + orange (user-chosen, replaces the old blue theme).
// brand = orange (primary actions, highlights, selected states)
// navy  = dark navy (headings, header, dark/hero/CTA sections)
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FFF4E6',
          100: '#FFE4CC',
          200: '#FFD0A3',
          300: '#FFB26B',
          400: '#FF8A3D',
          500: '#F97316',
          600: '#EA580C',
          700: '#C2410C',
        },
        navy: {
          100: '#DCE6F2',
          300: '#8AA8CC',
          500: '#2E4A73',
          700: '#1E3A5F',
          800: '#16294A',
          900: '#0F2040',
          950: '#0B1F3A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Arial', 'sans-serif'],
        display: ['Georgia', 'Times New Roman', 'serif'],
      },
    },
  },
  plugins: [],
}
