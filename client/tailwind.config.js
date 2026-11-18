/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        blush: {
          50: '#FDF7F8',
          100: '#FCEEF0',
          200: '#F9D8DD',
          300: '#F4B5BE',
          400: '#EB8697',
          500: '#DD5970',
          600: '#C73B54',
          700: '#A72D43',
          800: '#8A2739',
          900: '#752535',
          950: '#430F1A',
        },
        champagne: {
          50: '#FBF9F2',
          100: '#F7F3E2',
          200: '#EFE5C3',
          300: '#E4D39D',
          400: '#D6BD72',
          500: '#D4AF37', // signature gold
          600: '#BE9627',
          700: '#99731F',
          800: '#7E5C20',
          900: '#6A4D20',
          950: '#3D2A0E',
        },
        ivory: {
          DEFAULT: '#FFFFF4',
          light: '#FFFFFD',
          warm: '#FBF9F5',
        },
        cream: {
          DEFAULT: '#FFFDD0',
          soft: '#FAF6ED',
          border: '#EFE9DE',
        },
        charcoal: {
          50: '#757580',
          100: '#5F5F69',
          200: '#494952',
          300: '#38383F',
          400: '#2A2A30',
          500: '#1F1F24',
          600: '#18181C',
          700: '#141417',
          800: '#0F0F12',
          900: '#0A0A0C',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'luxury': '0 20px 40px -15px rgba(212, 175, 55, 0.15)',
        'luxury-glow': '0 0 25px rgba(212, 175, 55, 0.25)',
        'rose-glow': '0 0 25px rgba(221, 89, 112, 0.25)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.25)',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #F3E5AB 0%, #D4AF37 50%, #AA7A1E 100%)',
        'blush-gradient': 'linear-gradient(135deg, #F9D8DD 0%, #DD5970 50%, #A72D43 100%)',
        'dark-luxury': 'radial-gradient(ellipse at top, #242228 0%, #121215 100%)',
      }
    },
  },
  plugins: [],
}
