/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}",
    "./routers/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        mainCyan: "#09564C",
        mainGreen: "#597A70",
        mainPink: "#926247",
        goldenrod: "#A16B28",
      },
    },
  },
  plugins: [],
}
