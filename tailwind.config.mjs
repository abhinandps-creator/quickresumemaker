/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#14213d',
        muted: '#64748b',
        paper: '#f7f8fc',
        brand: '#4f46e5'
      },
      boxShadow: { soft: '0 18px 50px rgba(22, 34, 65, .08)' }
    }
  },
  plugins: []
};