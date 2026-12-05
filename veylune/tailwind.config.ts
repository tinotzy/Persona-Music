import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#000000",
        surface: "var(--c-surface)",
        raised: "var(--c-raised)",
        line: "var(--c-line)",
        mute: "#8a8a8a",
        soft: "#c4c4c4",
      },
      borderRadius: { card: "16px", pill: "999px" },
      fontFamily: { sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
