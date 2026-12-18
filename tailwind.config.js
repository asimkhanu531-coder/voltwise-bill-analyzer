/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,mdx}",
    "./components/**/*.{js,jsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-onest)", "Onest", "sans-serif"],
      },
      colors: {
        ink: "#0a0a0a",
        surface: "#f1f0ee",
        surface2: "#e3e2df",
        line: "#e6e5e2",
        muted: "#8d8d8d",
        subtle: "#b6b6b6",
        accent: "#b15f2c",
        accentFrom: "#cf8047",
        accentTo: "#97501f",
        brand: {
          50: "#fdf4ee",
          100: "#fae5d3",
          500: "#cf8047",
          600: "#b15f2c",
          700: "#97501f",
          900: "#4a250d",
        },
      },
    },
  },
  plugins: [],
};
