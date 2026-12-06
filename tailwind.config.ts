import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#140F18",
        panel: "#261C2E",
        muted: "#70647A",
        paper: "#F0EAF6",
        pulse: "#CA80FF",
        lime: "#A5D071",
      },
    },
  },
  plugins: [],
};
export default config;
