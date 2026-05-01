import type { Config } from 'tailwindcss'

/**
 * Shared Tailwind CSS configuration for all DuneTrip apps.
 * Import and spread this in each app's tailwind.config.ts.
 *
 * Usage:
 *   import baseConfig from '@dunetrip/config/tailwind'
 *   export default { ...baseConfig, content: [...] } satisfies Config
 */
const baseConfig: Omit<Config, 'content'> = {
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0a1628',
          light:   '#122040',
          mid:     '#1a2f55',
          dark:    '#060e1a',
        },
        gold: {
          DEFAULT: '#c9a84c',
          light:   '#e4c06e',
          dark:    '#a07830',
          pale:    '#f5e8c4',
        },
        sand: {
          DEFAULT: '#f0e6d0',
          light:   '#faf6ef',
          dark:    '#d4c4a0',
        },
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        body:    ['DM Sans', 'system-ui', 'sans-serif'],
        sans:    ['DM Sans', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-xl': ['clamp(2.5rem, 6vw, 5rem)',   { lineHeight: '1.05', letterSpacing: '-0.03em' }],
        'display-lg': ['clamp(2rem, 4vw, 3.5rem)',    { lineHeight: '1.1',  letterSpacing: '-0.02em' }],
        'display-md': ['clamp(1.5rem, 3vw, 2.25rem)', { lineHeight: '1.15', letterSpacing: '-0.015em' }],
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #e4c06e 0%, #c9a84c 50%, #a07830 100%)',
        'navy-gradient': 'linear-gradient(180deg, #122040 0%, #0a1628 100%)',
        'hero-gradient': 'linear-gradient(180deg, rgba(10,22,40,0) 0%, rgba(10,22,40,0.7) 60%, #0a1628 100%)',
        'card-gradient': 'linear-gradient(145deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)',
        'desert-radial': 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(201,168,76,0.15) 0%, transparent 70%)',
      },
      boxShadow: {
        gold:        '0 4px 32px rgba(201, 168, 76, 0.2)',
        'gold-lg':   '0 8px 48px rgba(201, 168, 76, 0.3)',
        deep:        '0 24px 64px rgba(10, 22, 40, 0.6)',
        glass:       '0 8px 32px rgba(10, 22, 40, 0.3), inset 0 1px 0 rgba(255,255,255,0.06)',
        'card-hover':'0 16px 48px rgba(201, 168, 76, 0.15)',
      },
      borderRadius: {
        xl2: '20px',
        xl3: '28px',
      },
      backdropBlur: { xs: '4px' },
      animation: {
        'fade-up':    'fadeUp 0.6s ease forwards',
        shimmer:      'shimmer 1.8s infinite',
        'pulse-gold': 'pulseGold 2s ease-in-out infinite',
        float:        'float 4s ease-in-out infinite',
        'spin-slow':  'spin 20s linear infinite',
        gradient:     'gradientShift 6s ease infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulseGold: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(201, 168, 76, 0.4)' },
          '50%':      { boxShadow: '0 0 0 8px rgba(201, 168, 76, 0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        gradientShift: {
          '0%':   { backgroundPosition: '0% 50%' },
          '50%':  { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
      },
      spacing: { '18': '4.5rem', '22': '5.5rem', '26': '6.5rem', '30': '7.5rem' },
    },
  },
  plugins: [],
}

export default baseConfig
