// tailwind.config.js (Final Corrected Version)
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      typography: ({ theme }) => ({
        DEFAULT: {
          css: {
            '--tw-prose-body': theme('colors.gray[700]'),
            '--tw-prose-headings': theme('colors.gray[900]'),
            '--tw-prose-bold': theme('colors.gray[900]'),
            '--tw-prose-links': theme('colors.blue[600]'),
            '--tw-prose-hr': theme('colors.gray[200]'),
            '--tw-prose-bullets': theme('colors.gray[500]'),
            '--tw-prose-counters': theme('colors.gray[600]'),

            '--tw-prose-invert-body': theme('colors.gray[300]'),
            '--tw-prose-invert-headings': theme('colors.white'),
            '--tw-prose-invert-bold': theme('colors.white'),
            '--tw-prose-invert-links': theme('colors.blue[400]'),
            '--tw-prose-invert-hr': theme('colors.gray[800]'),
            '--tw-prose-invert-bullets': theme('colors.gray[400]'),
            '--tw-prose-invert-counters': theme('colors.gray[400]'),
            
            p: { fontSize: '1.125rem', lineHeight: '1.75', marginTop: '1.25em', marginBottom: '1.25em' },
            h1: { fontSize: '2.5rem', fontWeight: '800', marginTop: '1em', marginBottom: '0.5em' },
            h2: { fontSize: '2rem', fontWeight: '700', marginTop: '2em', marginBottom: '1em' },
            h3: { fontSize: '1.5rem', fontWeight: '600', marginTop: '1.6em', marginBottom: '0.6em' },

            // --- FINAL, EXPLICIT LIST STYLES ---
            ul: {
              listStyleType: 'disc',
              paddingLeft: '1.75rem', // Use rem for consistency
              marginTop: '1.5em',
              marginBottom: '1.5em',
            },
            ol: {
              listStyleType: 'decimal',
              paddingLeft: '1.75rem',
              marginTop: '1.5em',
              marginBottom: '1.5em',
            },
            li: {
              marginTop: '0.5em',
              marginBottom: '0.5em',
              paddingLeft: '0.25em'
            },
            'ul > li::marker': {
              color: 'var(--tw-prose-bullets)',
            },
            'ol > li::marker': {
                color: 'var(--tw-prose-counters)',
            },
            // --- END OF FIX ---
          },
        },
      }),
    },
  },
  plugins: [require('@tailwindcss/typography')],
}