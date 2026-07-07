// file: tailwind.config.ts 

import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Semantic Colors (Premium Dark Theme)
        'page-bg': '#000000',
        'surface': '#252525', // Dark Gray
        'surface-highlight': 'rgba(255, 255, 255, 0.05)',
        'border-light': 'rgba(255, 255, 255, 0.1)',
        
        // Brand Colors
        'brand-red': '#c91e08', // 
        'brand-red-dark': '#611208ff',
        'brand-black': '#000000', // Preto
        
        // Legacy/Compatibility (Mapped to new theme)
        'brand-background': '#000000',
        'brand-dark': '#111111',       
        'brand-light': '#252525',      
        'border': 'rgba(255, 255, 255, 0.1)',           
        
        // Text
        'text': {
          'primary': '#FFFFFF',   
          'secondary': '#A3A3A3', 
        },
        'color-icon': 'var(--color-icon, #c91e08)',
      },
      fontFamily: {
        title: ['var(--font-montserrat)', 'sans-serif'],
        sans: ['var(--font-inter)'],
        
      },
      borderRadius: {
        'lg': '8px',       // Elementos pequenos
        '2xl': '16px',     // Cards e Sidebar items
        '3xl': '24px',     // Estruturas principais Bento Grid
        '4xl': '32px',
      },
      boxShadow: {
        'sm': 'none',
        'md': 'none',
        'lg': 'none',
        'xl': 'none',
        '2xl': 'none',
        'card': 'none',
        'card-hover': 'none',
        'glow-primary': '0 0 20px rgba(255, 30, 0, 0.3)', // Laranja glow
        'premium': 'none',
      },
      keyframes: {
        'slide-up': {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        'slide-up': 'slide-up 0.5s ease-out',
        'fade-in': 'fade-in 0.4s ease-out',
        'scale-in': 'scale-in 0.3s ease-out',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #FF1E00 0%, #000000 100%)',
        'brand-gradient-admin': 'linear-gradient(180deg, #7a0808 0%, #660707 100%)',
        'brand-gradient-dark': 'linear-gradient(135deg, #000000 0%, #252525 100%)',
        'gradient-red-black': 'linear-gradient(90deg, #f31f03ff 0%, #000000 100%)',
        'gradient-black-red': 'linear-gradient(90deg, #000000 0%, #831c0fff 100%)',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
export default config