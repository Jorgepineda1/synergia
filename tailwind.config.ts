import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
    "./providers/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0E1116",
        sand: "#F5F1E8",
        accent: "#0F766E",
        danger: "#BE123C",
        brand: {
          primary: "#56A2A4",
          teal2: "#6CCBC9",
          accent: "#75CCD9",
          sky: "#88CAE5",
          gray: "#7A7A7A"
        }
      }
    }
  },
  plugins: []
};

export default config;
