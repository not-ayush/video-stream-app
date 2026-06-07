import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./pages/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}", "./app/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: {
          primary: "#000000",
          secondary: "#0a0a0a",
          elevated: "#141414",
        },
        border: {
          subtle: "#262626",
        },
        text: {
          primary: "#FFFFFF",
          secondary: "#A3A3A3",
          muted: "#737373",
        },
        teal: {
          DEFAULT: "#14B8A6",
          hover: "#0D9488",
          focus: "#0F766E",
        },
        emerald: {
          400: "#34D399",
          500: "#10B981",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;

