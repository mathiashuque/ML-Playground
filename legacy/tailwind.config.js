/** @type {import('tailwindcss').Config} */
const config = {
  darkMode: "class",
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background) / <alpha-value>)",
        foreground: "hsl(var(--foreground) / <alpha-value>)",

        surface: "hsl(var(--surface) / <alpha-value>)",
        "surface-2": "hsl(var(--surface-2) / <alpha-value>)",

        border: "hsl(var(--border) / <alpha-value>)",

        accent: "hsl(var(--accent) / <alpha-value>)",
        "accent-foreground": "hsl(var(--accent-foreground) / <alpha-value>)",

        nav: "hsl(var(--nav) / <alpha-value>)",
        panel: "hsl(var(--panel) / <alpha-value>)",
        "nav-border": "hsl(var(--nav-border) / <alpha-value>)",

        "panel-muted": "hsl(var(--panel-muted) / <alpha-value>)",
      },
    },
  },
  plugins: [],
};

export default config;
