const MAX_SIDE = 1600;

const cache = new Map<string, Promise<HTMLImageElement>>();

/** โหลดรูปพร้อมจำผลไว้ เพื่อไม่ต้อง decode ใหม่ทุกครั้งที่วาดการ์ด */
export function loadImage(src: string): Promise<HTMLImageElement> {
  const hit = cache.get(src);
  if (hit) return hit;
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    // รูปจากเซิร์ฟเวอร์ต้องขอแบบ CORS ไม่เช่นนั้น canvas จะอ่านพิกเซลเพื่อใส่ฟิลเตอร์ไม่ได้
    if (src.startsWith("http")) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => {
      cache.delete(src);
      reject(new Error("image load failed"));
    };
    img.src = src;
  });
  cache.set(src, promise);
  if (cache.size > 30) cache.delete(cache.keys().next().value!);
  return promise;
}

export function makeCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  return { canvas, ctx };
}

/** วาดให้เต็มกรอบโดยไม่ยืดรูป (เหมือน object-fit: cover) */
export function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | ImageBitmap,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const iw = "naturalWidth" in img ? img.naturalWidth : img.width;
  const ih = "naturalHeight" in img ? img.naturalHeight : img.height;
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
}

/** อ่านไฟล์แล้วย่อ เพื่อให้มือถือไม่ค้างกับรูปความละเอียดสูง */
export async function fileToPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const { canvas, ctx } = makeCanvas(w, h);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", 0.9);
  } finally {
    cache.delete(url);
    URL.revokeObjectURL(url);
  }
}

/** จับภาพจากกล้องแบบกลับซ้ายขวา ให้ตรงกับที่เห็นบนจอ */
export function videoToPhoto(video: HTMLVideoElement): string {
  const { canvas, ctx } = makeCanvas(video.videoWidth, video.videoHeight);
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.9);
}
