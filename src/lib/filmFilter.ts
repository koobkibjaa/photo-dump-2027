/** ค่าฟิลเตอร์ชุดเดียว ใช้ทั้ง CSS (ภาพสดจากกล้อง) และพิกเซลบน Canvas */
const FILM = { contrast: 1.07, brightness: 1.05, saturate: 0.84, sepia: 0.18 };

export const FILM_CSS =
  `contrast(${FILM.contrast}) brightness(${FILM.brightness}) ` +
  `saturate(${FILM.saturate}) sepia(${FILM.sepia})`;

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

/**
 * คำนวณฟิลเตอร์ทีละพิกเซลตามสูตรเดียวกับ CSS filter
 * ไม่ใช้ ctx.filter เพราะ Safari/iOS ไม่รองรับ แล้วฟิลเตอร์จะหายไปเงียบๆ
 */
export function applyFilm(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const image = ctx.getImageData(0, 0, w, h);
  const d = image.data;
  const { contrast, brightness, saturate: s, sepia } = FILM;
  const k = 1 - sepia;
  const tone = (v: number) => clamp(clamp((v - 127.5) * contrast + 127.5) * brightness);

  for (let i = 0; i < d.length; i += 4) {
    const r = tone(d[i]);
    const g = tone(d[i + 1]);
    const b = tone(d[i + 2]);

    const gray = (0.213 * r + 0.715 * g + 0.072 * b) * (1 - s);
    const r2 = clamp(gray + r * s);
    const g2 = clamp(gray + g * s);
    const b2 = clamp(gray + b * s);

    d[i] = r2 * (0.393 + 0.607 * k) + g2 * 0.769 * sepia + b2 * 0.189 * sepia;
    d[i + 1] = r2 * 0.349 * sepia + g2 * (0.686 + 0.314 * k) + b2 * 0.168 * sepia;
    d[i + 2] = r2 * 0.272 * sepia + g2 * 0.534 * sepia + b2 * (0.131 + 0.869 * k);
  }
  ctx.putImageData(image, 0, 0);
}
