import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "Plus Jakarta Sans", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        editorial: ["var(--font-serif)", "Instrument Serif", "Georgia", "serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "SF Mono", "monospace"],
      },
      colors: {
        bureau: {
          paper: "#fcfbf9",
          ledger: "#f4f2ec",
          ink: "#0f172a",
          body: "#334155",
          muted: "#575e6d",
          hairline: "#ddd8ce",
          control: "#7c8594",
          cobalt: "#1d4ed8",
        },
      },
    },
  },
  plugins: [],
};

export default config;
