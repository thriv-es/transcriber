/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        thrive: {
          DEFAULT: 'var(--thrive)',
          deep: 'var(--thrive-deep)',
          soft: 'var(--thrive-soft)',
        },
        sun: 'var(--sun)',
        signal: 'var(--signal)',
        ink: {
          primary: 'var(--ink-primary)',
          secondary: 'var(--ink-secondary)',
          muted: 'var(--ink-muted)',
        },
        surface: {
          base: 'var(--bg-base)',
          raised: 'var(--bg-raised)',
          sunken: 'var(--bg-sunken)',
        },
        line: {
          DEFAULT: 'var(--border-subtle)',
          strong: 'var(--border-strong)',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'sans-serif',
        ],
        serif: [
          'Source Serif 4',
          'Iowan Old Style',
          'Apple Garamond',
          'Georgia',
          'serif',
        ],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        eyebrow: ['12px', { lineHeight: '1.4', letterSpacing: '0.1em' }],
      },
      spacing: {
        's-1': '4px',
        's-2': '8px',
        's-3': '12px',
        's-4': '16px',
        's-5': '24px',
        's-6': '32px',
        's-7': '48px',
        's-8': '64px',
        's-9': '96px',
        's-10': '128px',
        's-11': '160px',
      },
      borderRadius: {
        sm: '6px',
        md: '12px',
        lg: '20px',
        pill: '999px',
      },
      transitionTimingFunction: {
        thrive: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      },
      transitionDuration: {
        thrive: '180ms',
      },
      maxWidth: {
        wrap: '1240px',
        'wrap-narrow': '760px',
      },
      keyframes: {
        dotBob: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-2px)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        'dot-bob': 'dotBob 2.4s cubic-bezier(0.2, 0.8, 0.2, 1) infinite alternate',
        'fade-in': 'fadeIn 180ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        'slide-up': 'slideUp 180ms cubic-bezier(0.2, 0.8, 0.2, 1)',
      },
    },
  },
  plugins: [],
};
