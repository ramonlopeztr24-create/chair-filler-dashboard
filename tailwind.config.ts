import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: "#F6EFE5",
          deep: "#EFE6D6",
        },
        espresso: {
          DEFAULT: "#231811",
          2: "#1B1410",
        },
        gold: {
          DEFAULT: "#C9A45C",
          deep: "#8E6A2E",
          light: "#E8D7A6",
        },
        ink: {
          DEFAULT: "#231811",
          muted: "rgba(35,24,17,0.62)",
          soft: "rgba(35,24,17,0.40)",
        },
        "on-dark": {
          DEFAULT: "#E8D7A6",
          mute: "rgba(232,215,166,0.62)",
        },
        success: "#2E7D52",
        danger: "#B5462E",
        imsg: "#0A84FF",
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "14px",
        hero: "20px",
        chip: "999px",
      },
      letterSpacing: {
        eyebrow: "0.32em",
        tight: "-0.02em",
        tighter: "-0.035em",
      },
    },
  },
  plugins: [],
};
export default config;
