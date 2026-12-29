import { roughen } from "./texture";

/** สติกเกอร์วาดเองทั้งหมด ใช้ร่วมกันทั้งบนการ์ดและหน้าเว็บ พิกัดอยู่ในช่วง -50 ถึง 50 */
type Ctx = CanvasRenderingContext2D;

const INK = "#1F2F55";
const SIZE = 320;

const fill = (ctx: Ctx, color: string, path: string) => {
  ctx.fillStyle = color;
  ctx.fill(new Path2D(path));
};
const line = (ctx: Ctx, color: string, width: number, path: string) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(path));
};
const dot = (ctx: Ctx, color: string, x: number, y: number, rx: number, ry = rx) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
};

const ART = {
  tomato(ctx: Ctx) {
    fill(ctx, "#D9301F", "M-2-24C16-36 42-24 41 6C40 32 20 42 0 41C-24 42-42 28-41 4C-40-24-18-34-2-24Z");
    fill(ctx, "#B51F18", "M41 4C40 32 20 42 0 41C-16 42-30 35-36 24C-12 38 26 30 41 4Z");
    line(ctx, "#FFB3A0", 5, "M-29-4C-28-11-24-15-19-17");
    fill(ctx, "#1F7A4C", "M-3-26L-24-40L-14-22L-32-12L-10-13L-6 6L4-13L25-7L11-23L25-37L5-28L4-46L-4-45Z");
  },
  cherry(ctx: Ctx) {
    line(ctx, "#1F7A4C", 5, "M-18 14C-14-12 0-30 16-40C14-20 18-4 22 10");
    fill(ctx, "#2E9A62", "M14-40C28-48 42-40 46-28C32-24 20-28 14-40Z");
    dot(ctx, "#D9301F", -20, 24, 19, 18);
    dot(ctx, "#B51F18", 22, 22, 18, 19);
    line(ctx, "#FFB3A0", 4, "M-30 20C-29 16-27 14-24 13M13 18C14 14 16 12 19 11");
  },
  orange(ctx: Ctx) {
    dot(ctx, "#F08A1D", 0, 0, 42);
    dot(ctx, "#FFF3D6", 0, 0, 36);
    ctx.fillStyle = "#FFA73B";
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.fill(new Path2D("M0-5L11-28C6-34-6-34-11-28Z"));
      ctx.restore();
    }
  },
  heart(ctx: Ctx) {
    fill(ctx, "#D9301F", "M0 42C-34 20-46 2-42-18C-37-40-10-42 0-20C10-42 38-40 42-18C46 2 32 22 0 42Z");
    dot(ctx, "#FFFFFF", -14, -8, 11, 13);
    dot(ctx, "#FFFFFF", 14, -8, 11, 13);
    dot(ctx, INK, -10, -5, 5, 6);
    dot(ctx, INK, 18, -5, 5, 6);
    line(ctx, INK, 4, "M-10 14C-4 21 6 21 12 13");
  },
  mushroom(ctx: Ctx) {
    fill(ctx, "#FFF3D6", "M-15 2C-13 20-20 36-14 41C-4 46 8 45 15 40C20 34 13 20 15 2Z");
    fill(ctx, "#D9301F", "M-43 6C-42-24-22-42 1-42C26-42 42-22 43 5C20 14-20 14-43 6Z");
    dot(ctx, "#FFFFFF", -20, -12, 8, 7);
    dot(ctx, "#FFFFFF", 6, -25, 9, 8);
    dot(ctx, "#FFFFFF", 25, -5, 7, 6);
  },
  star(ctx: Ctx) {
    fill(ctx, "#F5B82E", "M1-43L13-15L43-12L20 9L28 40L0 23L-27 41L-20 9L-43-10L-12-14Z");
    line(ctx, "#FFE79A", 4, "M-24-5L-8-8L-1-24");
  },
  egg(ctx: Ctx) {
    fill(ctx, "#FFFFFF", "M-8-38C10-46 24-32 32-22C48-10 44 14 28 22C18 40-6 44-20 32C-40 32-48 10-38-6C-38-24-24-34-8-38Z");
    line(ctx, "#D9DCE6", 3, "M-8-38C10-46 24-32 32-22C48-10 44 14 28 22C18 40-6 44-20 32C-40 32-48 10-38-6C-38-24-24-34-8-38Z");
    dot(ctx, "#F7A81B", -1, -2, 18, 17);
    line(ctx, "#FFE79A", 4, "M-11-5C-10-10-7-12-3-13");
  },
  pin(ctx: Ctx) {
    line(ctx, "#8B93A7", 5, "M-36 12L30-14C40-18 44-6 36-2L-34 26C-46 30-50 14-36 12");
    fill(ctx, "#D9301F", "M20-18C34-28 50-12 42 0C36 8 28 6 24 0Z");
  },
};

export type StickerName = keyof typeof ART;

const cache = new Map<StickerName, HTMLCanvasElement>();

/** วาดสติกเกอร์แล้วเติมขอบขาวรอบรูปทรงแบบไดคัท */
export function getSticker(name: StickerName): HTMLCanvasElement {
  const hit = cache.get(name);
  if (hit) return hit;
  const layer = () => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    return { canvas, ctx: canvas.getContext("2d")! };
  };
  const art = layer();
  art.ctx.translate(SIZE / 2, SIZE / 2);
  art.ctx.scale(SIZE / 116, SIZE / 116);
  ART[name](art.ctx);
  const printed = roughen(art.canvas, 3.2, 17, 0.34);

  const white = layer();
  white.ctx.drawImage(printed, 0, 0);
  white.ctx.globalCompositeOperation = "source-in";
  white.ctx.fillStyle = "#FFFFFF";
  white.ctx.fillRect(0, 0, SIZE, SIZE);

  const edge = layer();
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    edge.ctx.drawImage(white.canvas, Math.cos(a) * 10, Math.sin(a) * 10);
  }
  // ขอบขาวตัดด้วยกรรไกร หนาบางไม่เท่ากัน แล้วทิ้งเงากระดาษบางๆ
  const out = layer();
  out.ctx.shadowColor = "rgb(20 30 60 / 0.4)";
  out.ctx.shadowOffsetY = 2;
  out.ctx.shadowBlur = 3;
  out.ctx.drawImage(roughen(edge.canvas, 4, 34, 0.03), 0, 0);
  out.ctx.shadowColor = "transparent";
  out.ctx.drawImage(printed, 0, 0);
  cache.set(name, out.canvas);
  return out.canvas;
}

export function placeSticker(ctx: Ctx, name: StickerName, x: number, y: number, size: number, degrees = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.drawImage(getSticker(name), -size / 2, -size / 2, size, size);
  ctx.restore();
}
