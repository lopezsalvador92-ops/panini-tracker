import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        pitch: {
          50: "#f3faf4",
          100: "#e1f3e3",
          200: "#bee5c3",
          300: "#8fd09a",
          400: "#5db770",
          500: "#359a4f",
          600: "#247c3e",
          700: "#1e6334",
          800: "#1a4f2c",
          900: "#173f25",
        },
        gold: {
          50: "#fdf9ec",
          100: "#fbf0c6",
          200: "#f7df88",
          300: "#f2c84a",
          400: "#eeb423",
          500: "#dc9712",
          600: "#bd750d",
          700: "#955310",
          800: "#7c4214",
          900: "#693717",
        },
        ink: {
          50: "#f6f6f5",
          100: "#e7e7e5",
          200: "#cfcfcb",
          300: "#adada6",
          400: "#86867d",
          500: "#6b6b62",
          600: "#54544c",
          700: "#44443e",
          800: "#393934",
          900: "#1f1f1c",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-lg": ["clamp(2.25rem, 1.6rem + 3vw, 3.75rem)", { lineHeight: "1.05", letterSpacing: "-0.02em" }],
        "display-md": ["clamp(1.75rem, 1.3rem + 2vw, 2.5rem)", { lineHeight: "1.1", letterSpacing: "-0.015em" }],
        eyebrow: ["0.75rem", { lineHeight: "1.1", letterSpacing: "0.12em" }],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(23, 63, 37, 0.06), 0 1px 1px rgba(23, 63, 37, 0.04)",
        elevated: "0 6px 18px rgba(23, 63, 37, 0.08), 0 2px 6px rgba(23, 63, 37, 0.05)",
        "inset-hairline": "inset 0 0 0 1px rgba(23, 63, 37, 0.08)",
      },
      animation: {
        "fade-in": "fadeIn 200ms ease-out",
        "scale-in": "scaleIn 160ms ease-out",
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        scaleIn: {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
