import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#f8f5ff",
        surface: "#ffffff",
        line: "#e7ddff",
        text: "#221b2f",
        muted: "#6b647a",
        primary: "#6d28d9",
        accent: "#ff5f1f",
        danger: "#b91c1c"
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        panel: "0 10px 30px rgba(109, 40, 217, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;