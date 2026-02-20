import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#0b1020",
        card: "#11182b",
        muted: "#1c2740",
        border: "#2a3657",
        foreground: "#e8eefc"
      }
    }
  },
  plugins: []
};

export default config;
