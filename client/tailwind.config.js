/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#2563EB',     // Primary Royal Blue
          secondary: '#60A5FA',   // Secondary Sky Blue
          white: '#FCFCFA',       // Warm White
          beige: '#F5E9DA',       // Soft Beige
          gold: '#C9A227',        // Premium Gold
          dark: '#1E293B',        // Dark Slate
          gray: '#F7F9FC'         // Light Gray
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Sora', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 10px 30px -10px rgba(30, 41, 59, 0.08)',
        'premium-hover': '0 20px 40px -15px rgba(37, 99, 235, 0.15)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
      },
      borderRadius: {
        'premium': '1.25rem', // 20px
      }
    },
  },
  plugins: [],
}
