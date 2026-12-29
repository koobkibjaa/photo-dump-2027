/** เนื้อผ้า ขอบกรรไกร และหมึกพิมพ์ คำนวณจาก noise ที่คงที่ทุกครั้ง */

function hash(x: number, y: number, seed: number) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** noise นุ่ม 0–1 ถ้าระบุ wrap (จำนวนช่องตาราง) ลายจะต่อกันสนิทเมื่อปูซ้ำ */
function noise(x: number, y: number, seed: number, wrap = 0) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const at = (i: number, j: number) => (wrap ? hash(i % wrap, j % wrap, seed) : hash(i, j, seed));
  const top = at(x0, y0) * (1 - u) + at(x0 + 1, y0) * u;
  const bottom = at(x0, y0 + 1) * (1 - u) + at(x0 + 1, y0 + 1) * u;
  return top * (1 - v) + bottom * v;
}

function blank(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext("2d")! };
}

/**
 * บิดขอบให้เหมือนตัดด้วยกรรไกร และใส่เนื้อหมึกไม่เรียบ
 * amount = ระยะบิดเป็นพิกเซล, step = ความถี่ของรอยบิด, grain = ความหยาบของหมึก
 */
export function roughen(source: HTMLCanvasElement, amount: number, step: number, grain: number): HTMLCanvasElement {
  const { width: w, height: h } = source;
  const { canvas, ctx } = blank(w, h);
  const src = source.getContext("2d")!.getImageData(0, 0, w, h).data;
  const image = ctx.createImageData(w, h);
  const out = image.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = x + (noise(x / step, y / step, 1) - 0.5) * 2 * amount;
      const sy = y + (noise(x / step, y / step, 2) - 0.5) * 2 * amount;
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      if (x0 < 0 || y0 < 0 || x0 >= w - 1 || y0 >= h - 1) continue;
      const fx = sx - x0;
      const fy = sy - y0;
      const p = (y0 * w + x0) * 4;
      const o = (y * w + x) * 4;
      const weights = [(1 - fx) * (1 - fy), fx * (1 - fy), (1 - fx) * fy, fx * fy];
      const at = [p, p + 4, p + w * 4, p + w * 4 + 4];
      let r = 0, g = 0, b = 0, a = 0;
      for (let k = 0; k < 4; k++) {
        const alpha = src[at[k] + 3] * weights[k];
        a += alpha;
        r += src[at[k]] * alpha;
        g += src[at[k] + 1] * alpha;
        b += src[at[k] + 2] * alpha;
      }
      if (a < 1) continue;
      const tone = 1 + grain * (noise(x / 2.2, y / 2.2, 3) - 0.5 + (noise(x / 26, y / 26, 4) - 0.5) * 0.9);
      out[o] = (r / a) * tone;
      out[o + 1] = (g / a) * tone;
      out[o + 2] = (b / a) * tone;
      out[o + 3] = a;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

const cache = new Map<string, HTMLCanvasElement>();
function cached(key: string, make: () => HTMLCanvasElement) {
  const canvas = cache.get(key) ?? make();
  cache.set(key, canvas);
  return canvas;
}

/** ผ้าลายสก็อตหนึ่งแผ่น 4x4 ตา ปูต่อกันได้ ตาละ GINGHAM_CHECK พิกเซล */
export const GINGHAM_CHECK = 44;
export function ginghamTile(color: string): HTMLCanvasElement {
  return cached(`gingham${color}`, () => {
    const size = GINGHAM_CHECK * 4;
    const [cr, cg, cb] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    const { canvas, ctx } = blank(size, size);
    const image = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const wobble = (noise(x / 22, y / 22, 5, 8) - 0.5) * 2.4;
        const warp = Math.floor((x + wobble + size) / GINGHAM_CHECK) % 2 === 0;
        const weft = Math.floor((y + wobble + size) / GINGHAM_CHECK) % 2 === 0;
        // ด้ายยืนกับด้ายพุ่งสลับกันขึ้นบน สีจึงผสมกันแบบผ้าทอจริง
        const over = (x + y) % 4 < 2 ? warp : weft;
        const dye = (over ? 0.62 : 0) + (warp ? 0.14 : 0) + (weft ? 0.14 : 0);
        const thread = 0.95 + 0.06 * noise(x / 1.1, y / 5.5, 6, 160) + 0.03 * noise(x / 44, y / 44, 7, 4);
        const o = (y * size + x) * 4;
        image.data[o] = (255 + (cr - 255) * dye) * thread;
        image.data[o + 1] = (253 + (cg - 253) * dye) * thread;
        image.data[o + 2] = (248 + (cb - 248) * dye) * thread;
        image.data[o + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  });
}

/** ผ้ายีนส์: ลายทแยงกับเส้นด้ายหนาบางตามแนวตั้ง */
export function denimTile(): HTMLCanvasElement {
  return cached("denim", () => {
    const size = 240;
    const { canvas, ctx } = blank(size, size);
    const image = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const twill = (x + y * 2) % 6 < 2 ? 26 : 0;
        const slub = (noise(x / 1.5, y / 30, 8, 160) - 0.5) * 34;
        const fade = (noise(x / 60, y / 60, 9, 4) - 0.5) * 20;
        const v = twill + slub + fade;
        const o = (y * size + x) * 4;
        image.data[o] = 44 + v;
        image.data[o + 1] = 70 + v;
        image.data[o + 2] = 116 + v;
        image.data[o + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  });
}

/** ส่งลายผ้าชุดเดียวกับบนการ์ดไปให้ CSS */
export function installFabrics() {
  const root = document.documentElement.style;
  root.setProperty("--fabric-blue", `url(${ginghamTile("#6FA8D6").toDataURL()})`);
  root.setProperty("--fabric-red", `url(${ginghamTile("#D9301F").toDataURL()})`);
  root.setProperty("--fabric-denim", `url(${denimTile().toDataURL()})`);
}
