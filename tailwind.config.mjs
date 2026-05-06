/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx,md,mdx}'],
  theme: {
    // Constitution Principle I — exact breakpoints, replacing Tailwind defaults.
    screens: {
      sm: '375px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
    },
    extend: {
      // Cálido y familiar — clarification Q4. Final hex values are placeholder
      // and will be tuned with the client's brand input. Authors MUST use these
      // tokens; raw hex in component styles is rejected by ESLint.
      colors: {
        warmth: {
          50: '#FBF6F0',
          100: '#F5E9DA',
          200: '#EBD2B5',
          300: '#DEB68B',
          400: '#CE9762',
          500: '#B97A41',
          600: '#9C6132',
          700: '#7A4B27',
          800: '#5A371D',
          900: '#3C2515',
        },
        wood: {
          50: '#F8F4EE',
          100: '#EBDFCD',
          200: '#D5BFA0',
          300: '#BD9D72',
          400: '#A37F4F',
          500: '#85633A',
          600: '#684C2C',
          700: '#4D3820',
          800: '#332515',
          900: '#1B130A',
        },
        ink: '#2A2118',
        surface: {
          DEFAULT: '#FAF6F0',
          muted: '#F0E8DC',
        },
        accent: {
          DEFAULT: '#C9871F',
          hover: '#A86F14',
        },
      },
      fontFamily: {
        serif: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        // Soft rounded shapes per Q4
        DEFAULT: '0.625rem',
        md: '0.75rem',
        lg: '1rem',
        xl: '1.5rem',
        '2xl': '2rem',
      },
      maxWidth: {
        prose: '65ch',
      },
      minHeight: {
        // Constitution Principle I — 44×44 hit-target floor
        touch: '44px',
      },
      minWidth: {
        touch: '44px',
      },
    },
  },
  plugins: [],
}
