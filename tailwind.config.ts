import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        alivio: {
          bg: '#FDF7EF',
          card: '#FFFFFF',
          text: '#2D1F11',
          dim: '#6B5440',
          border: '#E5D6C0',
          primary: '#B5703A',
          'primary-light': '#F5E6D5',
          teal: '#4D8FA3',
          'teal-light': '#D8EEF5',
          positive: '#4A7C5F',
          'positive-light': '#D8EDE4',
          alert: '#C07538',
          'alert-light': '#FAEBD7',
        },
      },
    },
  },
  plugins: [],
};
export default config;
