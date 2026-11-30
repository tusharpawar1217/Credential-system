/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        framer: {
          bg: '#000000',
          surface: '#0A0A0A',
          card: '#111111',
          elevated: '#161616',
          blue: '#0099FF',
          'blue-dark': '#0066FF',
          violet: '#8B5CF6',
          cyan: '#06B6D4',
        },
      },
      backgroundImage: {
        'framer-radial': 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(0, 153, 255, 0.22), transparent)',
        'framer-glow': 'radial-gradient(circle at center, rgba(0, 153, 255, 0.16), transparent 70%)',
      },
    },
  },
  plugins: [],
};
