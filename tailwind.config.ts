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
          paper: "#f6f3ec",
          ledger: "#ede9df",
          darkroom: "#14171d",
          ink: "#14171d",
          body: "#3d434e",
          muted: "#5c626e",
          hairline: "#dfdbd0",
          control: "#848a94",
          cobalt: "#1b43a8",
        },
      },
      transitionTimingFunction: {
        optical: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
