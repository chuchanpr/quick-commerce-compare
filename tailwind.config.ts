import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#f5f5f4",
        surface: "#ffffff",
        line: "#d6d3d1",
        text: "#1c1917",
        muted: "#57534e",
        primary: "#44403c",
        accent: "#166534",
        danger: "#b91c1c"
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        panel: "0 2px 8px rgba(28, 25, 23, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;