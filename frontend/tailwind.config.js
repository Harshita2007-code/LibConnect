/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // 1. FOREST (Deep botanical green from dark logo circle & bottom book pages)
        forest: {
          950: '#0D1D15',
          900: '#142B1F',
          800: '#1B3B2B',
          700: '#234B37',
          600: '#2B5B43',
          500: '#376E52',
        },
        // 2. SAGE (Soft leaf & middle page green from logo sprout & "connect" text)
        sage: {
          900: '#2E4234',
          700: '#4E6A55',
          600: '#5C7962',
          500: '#6E8B74',
          400: '#8BA88E',
          300: '#AEC4B0',
          200: '#DCE6DD',
          100: '#EBF1EB',
        },
        // 3. COPPER (Warm bronze/copper ring, arch & star from logo)
        copper: {
          DEFAULT: '#B87D4B',
          hover: '#C68B59',
          light: '#D8A473',
          soft: '#F4E6D8',
          tan: '#CBB282',
        },
        // 4. PAPER (Artisanal warm off-white from light logo circle & top book pages)
        paper: {
          outer: '#ECE8DF',
          surface: '#F5F3EE',
          card: '#FAF8F4',
          badge: '#EAE4D7',
          border: '#DDD6C7',
        },
        parchment: {
          outer: '#ECE8DF',
          surface: '#F5F3EE',
          card: '#FAF8F4',
          badge: '#EAE4D7',
          border: '#DDD6C7',
        },
        gold: {
          DEFAULT: '#B87D4B',
          hover: '#C68B59',
          muted: '#CBB282',
        },
        mint: {
          pill: '#8BA88E',
          soft: '#DCE6DD',
        },
        pastel: {
          lavender: '#EAE4D7',
          blue: '#DCE6DD',
          mint: '#DCE6DD',
          peach: '#F4E6D8',
        },
        // Map indigo -> Forest & Sage
        indigo: {
          50: '#F5F3EE',
          100: '#EAE4D7',
          200: '#DCE6DD',
          300: '#8BA88E',
          400: '#6E8B74',
          500: '#376E52',
          600: '#1B3B2B',
          700: '#142B1F',
          800: '#142B1F',
          900: '#0D1D15',
          950: '#09140E',
        },
        // Map violet -> Copper & Forest
        violet: {
          50: '#FAF5EF',
          100: '#F4E6D8',
          200: '#E6CCB3',
          300: '#D8A473',
          400: '#C68B59',
          500: '#B87D4B',
          600: '#9E6637',
          700: '#7D4E27',
          800: '#1B3B2B',
          900: '#142B1F',
          950: '#0D1D15',
        },
        // Map slate -> Warm Paper, Sage & Forest neutrals
        slate: {
          50: '#FAF8F4',
          100: '#F5F3EE',
          200: '#DDD6C7',
          300: '#C5BCAE',
          400: '#8BA88E',
          500: '#5C7463',
          600: '#3F5646',
          700: '#273E30',
          800: '#183124',
          900: '#142B1F',
          950: '#0D1D15',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
      },
      borderRadius: {
        xl: '14px',
        '2xl': '20px',
        '3xl': '28px',
      },
    },
  },
  plugins: [],
};
