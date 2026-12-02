/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── Palette officielle SAY AUTO SERVICE ──────────────────
        // Bleu principal : boutons, liens, éléments de marque
        primary: {
          50:  '#EAF1F8', // Bleu glacier — fonds secondaires, cartes
          100: '#d5e6f4',
          200: '#abcde9',
          300: '#7fb3de',
          400: '#549ad3',
          500: '#2a81c8',
          600: '#0756A5', // ← Bleu principal (boutons, liens)
          700: '#054585',
          800: '#043466',
          900: '#092D52', // ← Bleu nuit (en-têtes, nav, footer)
          950: '#061d35',
        },
        // Nuances neutres & texte — basées sur la palette SAY AUTO
        dark: {
          50:  '#EAF1F8', // Bleu glacier — fonds secondaires
          100: '#dde7f0',
          200: '#C0C7D0', // ← Argent métallisé (bordures, finitions)
          300: '#a4b0be',
          400: '#8595a7',
          500: '#68788A', // ← Texte secondaire
          600: '#546070',
          700: '#3f4a58',
          800: '#2b3542',
          900: '#14263A', // ← Texte foncé principal
          950: '#092D52', // ← Bleu nuit (arrière-plans sombres)
        },
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
      animation: {
        'fade-in':   'fadeIn 0.3s ease-in-out',
        'slide-up':  'slideUp 0.3s ease-out',
        'slide-down':'slideDown 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        slideDown: {
          '0%':   { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',      opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
