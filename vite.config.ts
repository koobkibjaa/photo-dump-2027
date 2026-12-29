import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // path แบบ relative ทำให้วางไว้ในโฟลเดอร์ย่อย (เช่น GitHub Pages) ได้ด้วย
  base: "./",
});
