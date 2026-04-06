import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#102a43",
        mist: "#f6f3eb",
        ocean: "#0f766e",
        coral: "#f97360",
        sand: "#eadcc7",
        pine: "#164e63",
      },
      boxShadow: {
        panel: "0 24px 80px rgba(16, 42, 67, 0.12)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      fontFamily: {
        sans: ["Space Grotesk", "Segoe UI", "sans-serif"],
        serif: ["Instrument Serif", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;

