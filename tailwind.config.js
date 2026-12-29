/** @type {import('tailwindcss').Config} */
export default {
  // ไม่ให้สี hover ค้างหลังแตะบนมือถือ
  future: { hoverOnlyWhenSupported: true },
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      screens: {
        // จอคอม และมือถือแนวนอน: วางการ์ดกับแผงเครื่องมือข้างกัน
        wide: { raw: "(min-width: 900px), (orientation: landscape) and (max-height: 560px)" },
      },
      colors: {
        tomato: { DEFAULT: "#D9301F", dark: "#B51F18" },
        leaf: "#1F8A5B",
        butter: "#FFD65C",
        line: "#C9D3E4",
        ink: { DEFAULT: "#1F2F55", soft: "#55628A" },
      },
      fontFamily: {
        sans: ["Anuphan", "system-ui", "sans-serif"],
        hand: ["Nanum Pen Script", "Sriracha", "cursive"],
        display: ["Londrina Solid", "Sriracha", "sans-serif"],
      },
    },
  },
  plugins: [],
};
