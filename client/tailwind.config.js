/** @type {import('tailwindcss').Config} */
export default {
  // The site is light-only. 'class' keeps the dark: utilities inside journal
  // article HTML inert, since nothing ever adds the class.
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          // Sampled from the logo: the C, the wordmark and the bulb.
          navy: '#012974',
          primary: '#1A5BC4', // action blue: links, buttons, focus (6:1 on paper)
          secondary: '#6AA8F0', // sky: accents on navy
          gold: '#DFA421', // spark fills and highlights
          'gold-deep': '#8A5D00', // gold that is safe for text on paper
          ink: '#0B1B3F', // body text
          paper: '#FBF8F1', // page background
          beige: '#F5E9DA',
          // Kept for the admin dashboard, which uses these names.
          white: '#FCFCFA',
          dark: '#0B1B3F',
          gray: '#F3F1EA',
        },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        heading: ['"Sora Variable"', 'Sora', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        premium: '0 1px 0 rgba(1, 41, 116, 0.04), 0 12px 32px -14px rgba(1, 41, 116, 0.18)',
        'premium-hover': '0 1px 0 rgba(1, 41, 116, 0.05), 0 22px 44px -18px rgba(26, 91, 196, 0.32)',
        glass: '0 8px 32px 0 rgba(1, 41, 116, 0.08)',
        sheet: '0 1px 0 rgba(1, 41, 116, 0.05), 0 2px 6px -2px rgba(1, 41, 116, 0.08)',
      },
      borderRadius: {
        premium: '1.25rem',
      },
      maxWidth: {
        site: '77.5rem',
      },
    },
  },
  plugins: [],
};
