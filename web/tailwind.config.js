/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#071613', 900: '#0B211C', 800: '#12332C', 700: '#1C473E', 600: '#2A5C51',
        },
        verify: {
          50: '#EFFAF5', 100: '#D7F2E5', 200: '#AEE5CB', 300: '#79D2AA', 400: '#3FB886',
          500: '#179B69', 600: '#0E7C5A', 700: '#0C6349', 800: '#0B4E3A', 900: '#093D2E',
        },
        saffron: {
          50: '#FFF6ED', 100: '#FFEAD1', 200: '#FED0A2', 300: '#FDB06D', 400: '#FA8A3C',
          500: '#F26B1B', 600: '#E8742C', 700: '#B84A0F', 800: '#8C3A12', 900: '#6B2E12',
        },
        surface: { DEFAULT: '#F6F9F7', card: '#FFFFFF', sunken: '#EDF3F0' },
        line: { DEFAULT: '#DDE8E2', strong: '#C2D4CB' },
        status: {
          ban: '#B4232B', recall: '#C2410C', restriction: '#B7791F', withdrawal: '#7C3AED',
          notapproved: '#64748B', quality: '#D97706', safety: '#DC2626', approval: '#0E7C5A',
          advisory: '#2563EB', resolved: '#0E7C5A', proposed: '#7C3AED',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Inter Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(11,33,28,0.05), 0 8px 24px -12px rgba(11,33,28,0.12)',
        lift: '0 2px 4px rgba(11,33,28,0.06), 0 16px 40px -16px rgba(11,33,28,0.22)',
        glow: '0 0 0 1px rgba(23,155,105,0.18), 0 8px 30px -8px rgba(23,155,105,0.35)',
      },
      borderRadius: { xl2: '1.25rem', '3xl': '1.75rem' },
      maxWidth: { prose2: '72rem' },
    },
  },
  plugins: [],
};
