/** @type {import('tailwindcss').Config} */
// Luciole brand worlds: Nocturne (after dark), Maison (daylight craft),
// Atelier (quiet luxury). The app shell lives in Nocturne.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#14161A',
        dusk: '#23202B',
        char: '#2A2620',
        bone: '#EFE9DD',
        ember: '#C8973F',
        'ember-soft': '#E3C07E',
        moth: '#8B8B85',
        oxblood: '#5E2A2A',
        sand: '#E7DFD1',
        sable: '#3A332C',
        brass: '#B08D57',
        clay: '#B97A56',
        verdigris: '#6F8A7C',
        parchment: '#E9E1D2',
        warmgrey: '#B9B2A6',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Lato', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
