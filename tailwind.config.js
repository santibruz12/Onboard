/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./client/index.html",
    "./client/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: 'hsl(210, 100%, 95%)',
          100: 'hsl(210, 100%, 90%)',
          200: 'hsl(210, 100%, 80%)',
          300: 'hsl(210, 100%, 70%)',
          400: 'hsl(210, 100%, 60%)',
          500: 'hsl(210, 100%, 50%)',
          600: 'hsl(210, 100%, 45%)',
          700: 'hsl(210, 100%, 40%)',
          800: 'hsl(210, 100%, 35%)',
          900: 'hsl(210, 100%, 25%)',
        },
        success: {
          50: 'hsl(120, 60%, 95%)',
          500: 'hsl(120, 60%, 50%)',
          700: 'hsl(120, 60%, 40%)',
        },
        error: {
          50: 'hsl(0, 70%, 95%)',
          500: 'hsl(0, 70%, 50%)',
          700: 'hsl(0, 70%, 40%)',
        }
      }
    },
  },
  plugins: [],
}