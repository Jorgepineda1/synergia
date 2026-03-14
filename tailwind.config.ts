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
        ink: "#0B1E2E",
        sand: "#F7F8FA",
        accent: "#1C9454",
        danger: "#BE123C",
        brand: {
          primary: "#14446C",
          teal2: "#1C9454",
          accent: "#1C9454",
          sky: "#CC9C44",
          gold: "#CC9C44",
          gray: "#4A5A6A",
          white: "#FFFFFF",
          black: "#000000"
        }
      }
    }
  },
  plugins: []
};

export default config;
