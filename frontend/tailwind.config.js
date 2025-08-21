// tailwind.config.js
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#2563eb", // blue-600
        secondary: "#9333ea", // purple-600
        accent: "#f97316", // orange-500
        dark: "#1f2937", // gray-800
        light: "#f9fafb", // gray-50
      },
      boxShadow: {
        card: "0 2px 6px rgba(0,0,0,0.1)",
      },
    },
  },
  plugins: [],
};
