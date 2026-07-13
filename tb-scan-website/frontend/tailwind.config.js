/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        void: "#0B1013",
        panel: "#121A1E",
        raised: "#1A2328",
        hairline: "#26333A",
        film: "#EEF0EF",
        "film-dim": "#D7DBDA",
        ink: "#0F1417",
        cyan: {
          DEFAULT: "#49C7B8",
          soft: "#2E453F",
          bright: "#7BE0D3",
        },
        amber: {
          DEFAULT: "#E8A23D",
          soft: "#4A3A22",
        },
        text: {
          DEFAULT: "#E9EDEC",
          muted: "#93A3A8",
          faint: "#5D6C71",
        },
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 20px 60px -20px rgba(0,0,0,0.6)",
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-6%)", opacity: "0" },
          "10%": { opacity: "1" },
          "90%": { opacity: "1" },
          "100%": { transform: "translateY(106%)", opacity: "0" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        scan: "scan 1.8s ease-in-out infinite",
        fadeUp: "fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) both",
        pulseSoft: "pulseSoft 2.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
