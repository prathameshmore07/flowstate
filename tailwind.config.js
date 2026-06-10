/* eslint-env node */
/** @type {import('tailwindcss').Config} */
const config = {
  darkMode: ["class"],
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        background: "var(--background)",
        foreground: "var(--foreground)",
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        // Legacy variables retained to avoid breaking existing DnD Board components initially
        fs: {
          canvas: 'var(--fs-canvas)',
          surface: 'var(--fs-surface)',
          'surface-hover': 'var(--fs-surface-hover)',
          elevated: 'var(--fs-elevated)',
          'elevated-hover': 'var(--fs-elevated-hover)',
          overlay: 'var(--fs-overlay)',
          border: 'var(--fs-border)',
          'border-mid': 'var(--fs-border-mid)',
          'border-hi': 'var(--fs-border-hi)',
          iris: {
            400: 'var(--fs-iris-400)',
            600: 'var(--fs-iris-600)',
          },
          text: {
            1: 'var(--fs-text-1)',
            2: 'var(--fs-text-2)',
            3: 'var(--fs-text-3)',
            iris: 'var(--fs-text-iris)',
          },
          success: 'var(--fs-success)',
          warning: 'var(--fs-warning)',
          danger: 'var(--fs-danger)',
          'danger-bg': 'var(--fs-danger-bg)',
          urgent: 'var(--fs-urgent)',
          high: 'var(--fs-high)',
          medium: 'var(--fs-medium)',
          low: 'var(--fs-low)',
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        // Legacy
        chip: '4px',
        tag: '6px',
        btn: '6px',
        card: '10px',
        panel: '14px',
        modal: '16px',
      },
      fontFamily: {
        sans: ['Inter', 'SF Pro Display', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        display: ['24px', { lineHeight: '1.2', fontWeight: '600', letterSpacing: '-0.02em' }],
        heading: ['18px', { lineHeight: '1.3', fontWeight: '600', letterSpacing: '-0.01em' }],
        subhead: ['14px', { lineHeight: '1.4', fontWeight: '500' }],
        body: ['13px', { lineHeight: '1.5', fontWeight: '400' }],
        caption: ['12px', { lineHeight: '1.4', fontWeight: '400' }],
        label: ['11px', { lineHeight: '1.2', fontWeight: '500', letterSpacing: '0.04em' }],
        mono: ['12px', { lineHeight: '1.4', fontWeight: '400' }],
      },
      boxShadow: {
        card: '0 0 0 1px var(--fs-border), 0 2px 8px rgba(0,0,0,0.4)',
        'card-hover': '0 0 0 1px var(--fs-border-mid), 0 4px 16px rgba(0,0,0,0.6)',
        panel: '0 0 0 1px var(--fs-border), 0 8px 32px rgba(0,0,0,0.5)',
        overlay: '0 0 0 1px var(--fs-border-mid), 0 12px 48px rgba(0,0,0,0.6)',
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
