/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        violet: {
          950: "#2e1065",
        },
        finledge: {
          purple: "#7c3aed",
          purpleDark: "#5b21b6",
          purpleLight: "#a78bfa",
          bg: "#f7f5fc",
          card: "#ffffff",
          orange: "#f97316",
          blue: "#3b82f6",
          green: "#22c55e",
          cyan: "#06b6d4",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(124, 58, 237, 0.15)",
        card: "0 2px 12px 0 rgba(30, 20, 60, 0.06)",
      },
      backgroundImage: {
        "hero-gradient": "linear-gradient(135deg, #4c1d95 0%, #7c3aed 45%, #a78bfa 100%)",
      },
    },
  },
  plugins: [],
};
