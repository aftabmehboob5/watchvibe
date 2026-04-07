import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        bg: '#080b12',
        card: '#0f1523',
        muted: '#93a4c7',
        accent: '#4f7cff'
      }
    }
  },
  plugins: []
};

export default config;
