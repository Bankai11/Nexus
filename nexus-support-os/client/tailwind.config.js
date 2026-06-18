/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          deep: '#050816',
          card: '#071028',
          overlay: '#0b132b',
        },
        accent: {
          cyan: '#00E5FF',
          blue: '#2563EB',
        },
        muted: '#A1A1AA',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
