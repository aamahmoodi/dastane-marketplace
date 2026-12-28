import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-vazirmatn)', 'Tahoma', 'Arial', 'sans-serif'],
      },
      colors: {
        canvas: '#FAF7F2',
        surface: '#FFFFFF',
        subtle: '#F2ECE1',
        border: {
          DEFAULT: '#EAE2D6',
        },
        primary: {
          DEFAULT: '#C85A32',
          hover: '#A84623',
        },
        secondary: {
          DEFAULT: '#3F624D',
          soft: '#EAF2EC',
        },
        ink: {
          DEFAULT: '#231F1E',
          secondary: '#6E655F',
        },
        danger: {
          DEFAULT: '#C53929',
          soft: '#FDECEB',
        },
        success: {
          DEFAULT: '#2E7D4F',
          soft: '#EAF2EC',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(35, 31, 30, 0.04), 0 4px 12px rgba(35, 31, 30, 0.04)',
        'card-hover': '0 4px 12px rgba(35, 31, 30, 0.06), 0 10px 24px rgba(35, 31, 30, 0.07)',
        sheet: '0 -8px 30px rgba(35, 31, 30, 0.14)',
      },
    },
  },
  plugins: [],
};

export default config;
