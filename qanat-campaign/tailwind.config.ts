import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        qanat: {
          'green-light': '#D3FFB5',
          'green': '#B9FF8A',
          'pink': '#FF3273',
          'crimson': '#CC2B5E',
          'dark': '#303030',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'qanat-gradient': 'linear-gradient(135deg, #303030 0%, #1a1a2e 50%, #16213e 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #B9FF8A, 0 0 10px #B9FF8A' },
          '100%': { boxShadow: '0 0 20px #B9FF8A, 0 0 40px #B9FF8A' },
        },
      },
    },
  },
  plugins: [],
}

export default config
