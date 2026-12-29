import { getBack, getFrame, type FrameTheme } from "../data/themes";
import type { CardDesign, Photos, Rect, SlotCount } from "../types";
import { applyFilm } from "./filmFilter";
import { drawCover, loadImage, makeCanvas } from "./image";
import { CARD_H, CARD_W, getCells } from "./layout";
import { fitLine, wrapText } from "./text";

const SIGN = "Caprasimo";

const CAPTION = "happy new year 2027";

/** ตัวอักษรที่โชว์ในช่องว่าง การ์ดที่ยังไม่มีรูปจะได้ไม่ดูโล่ง */
const EMPTY_LABELS: Record<SlotCount, string[]> = {
  2: ["20", "27"],
  3: ["2027", "new", "year"],
  4: ["2", "0", "2", "7"],
  6: ["2", "0", "2", "7", "new", "year"],
};

async function loadFont(font: string, text: string) {
  // ส่งข้อความจริงไปด้วย เพราะไฟล์ฟอนต์แยกชุดไทยกับละติน
  await document.fonts.load(`400 40px "${font}"`, text || "ก").catch(() => undefined);
}

const photoCache = new Map<string, HTMLCanvasElement>();

async function renderPhoto(src: string, w: number, h: number, film: boolean) {
  const key = `${w}x${h}:${film}:${src}`;
  const hit = photoCache.get(key);
  if (hit) return hit;
  const img = await loadImage(src);
  const { canvas, ctx } = makeCanvas(w, h);
  drawCover(ctx, img, 0, 0, w, h);
  if (film) applyFilm(ctx, w, h);
  photoCache.set(key, canvas);
  if (photoCache.size > 16) photoCache.delete(photoCache.keys().next().value!);
  return canvas;
}

function drawEmptyCell(ctx: CanvasRenderingContext2D, cell: Rect, label: string, theme: FrameTheme, index: number) {
  ctx.fillStyle = theme.cell;
  ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
  ctx.fillStyle = theme.inks?.[index % theme.inks.length] ?? theme.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  fitLine(ctx, label, SIGN, Math.round(cell.h * 0.62), cell.w * 0.72);
  // จัดกึ่งกลางจากขอบตัวอักษรจริง เพราะฟอนต์ไทยเผื่อที่ว่างด้านบนไว้ไม่เท่าด้านล่าง
  const m = ctx.measureText(label);
  const offset = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  ctx.fillText(label, cell.x + cell.w / 2, cell.y + cell.h / 2 + offset);
}

function drawCaption(ctx: CanvasRenderingContext2D, theme: FrameTheme) {
  ctx.save();
  ctx.translate(CARD_W / 2, 1412);
  if (theme.label) {
    ctx.rotate(-0.025);
    ctx.fillStyle = theme.label;
    ctx.fillRect(-325, -52, 650, 104);
  }
  ctx.fillStyle = theme.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `400 56px "${SIGN}"`;
  ctx.fillText(CAPTION, 0, 4);
  ctx.restore();
}

type FrontDesign = Pick<CardDesign, "slots" | "frame" | "film">;

/** แยกชั้นใต้รูปกับชั้นทับรูป วิดีโอจะได้แทรกภาพเคลื่อนไหวไว้ตรงกลาง */
export async function renderFrontLayers(design: FrontDesign, photos: Photos) {
  const theme = getFrame(design.frame);
  const overlaySrc = theme.png[design.slots] ?? theme.png.any;
  const { canvas: under, ctx } = makeCanvas(CARD_W, CARD_H);
  const { canvas: over, ctx: overCtx } = makeCanvas(CARD_W, CARD_H);
  await loadFont(SIGN, CAPTION);

  ctx.fillStyle = theme.base;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  const cells = getCells(design.slots);
  if (!overlaySrc) theme.decor?.(ctx, cells);

  for (const [i, cell] of cells.entries()) {
    const src = photos[i];
    if (src) ctx.drawImage(await renderPhoto(src, cell.w, cell.h, design.film), cell.x, cell.y);
    else drawEmptyCell(ctx, cell, EMPTY_LABELS[design.slots][i], theme, i);
  }

  if (overlaySrc) {
    overCtx.drawImage(await loadImage(overlaySrc), 0, 0, CARD_W, CARD_H);
  } else {
    drawCaption(overCtx, theme);
    theme.stickers?.(overCtx);
  }
  return { under, over };
}

export async function renderFront(design: FrontDesign, photos: Photos): Promise<HTMLCanvasElement> {
  const { under, over } = await renderFrontLayers(design, photos);
  under.getContext("2d")!.drawImage(over, 0, 0);
  return under;
}

function drawStamp(ctx: CanvasRenderingContext2D) {
  const x = 810;
  const y = 84;
  const w = 180;
  const h = 216;
  ctx.fillStyle = "#D9301F";
  ctx.fillRect(x, y, w, h);
  // เจาะขอบให้เป็นรอยปรุแสตมป์
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  const hole = (cx: number, cy: number) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
  };
  for (let i = 0; i <= 10; i++) {
    hole(x + (w * i) / 10, y);
    hole(x + (w * i) / 10, y + h);
  }
  for (let i = 1; i < 12; i++) {
    hole(x, y + (h * i) / 12);
    hole(x + w, y + (h * i) / 12);
  }
  ctx.restore();
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `400 84px "${SIGN}"`;
  ctx.fillText("20", x + w / 2, y + 66);
  ctx.fillText("27", x + w / 2, y + 150);
}

export async function renderBack(
  design: Pick<CardDesign, "back" | "to" | "message" | "from" | "font" | "color">,
): Promise<HTMLCanvasElement> {
  const theme = getBack(design.back);
  const to = design.to.trim();
  const from = design.from.trim();
  const message = design.message.trim();
  const { canvas, ctx } = makeCanvas(CARD_W, CARD_H);
  await Promise.all([
    loadFont(design.font, `to from ${to}${message}${from}`),
    loadFont(SIGN, "2027"),
  ]);

  if (!theme.png) {
    // แสตมป์วาดบนเลเยอร์แยก รอยปรุจึงไม่เจาะทะลุพื้นหลัง
    const stamp = makeCanvas(CARD_W, CARD_H);
    drawStamp(stamp.ctx);
    ctx.fillStyle = theme.base;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
    theme.pattern?.(ctx);
    ctx.drawImage(stamp.canvas, 0, 0);
  } else {
    ctx.fillStyle = theme.base;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
    drawCover(ctx, await loadImage(theme.png), 0, 0, CARD_W, CARD_H);
  }

  const left = 108;
  const right = CARD_W - 108;
  ctx.fillStyle = design.color;
  ctx.textBaseline = "alphabetic";

  if (to) {
    ctx.textAlign = "left";
    fitLine(ctx, `to ${to}`, design.font, 64, 660);
    ctx.fillText(`to ${to}`, left, 220);
  }

  if (message) {
    const top = 350;
    const height = 860;
    let size = 104;
    let lines: string[];
    do {
      size -= 4;
      ctx.font = `400 ${size}px "${design.font}"`;
      lines = wrapText(ctx, message, right - left);
    } while (size > 24 && lines.length * size * 1.6 > height);
    const lineHeight = size * 1.6;
    const start = top + (height - lines.length * lineHeight) / 2 + size * 1.1;
    ctx.textAlign = "left";
    lines.forEach((line, i) => ctx.fillText(line, left, start + i * lineHeight));
  }

  if (from) {
    ctx.textAlign = "right";
    fitLine(ctx, `from ${from}`, design.font, 64, right - left);
    ctx.fillText(`from ${from}`, right, 1370);
  }
  return canvas;
}

/** รวมด้านหน้าและด้านหลังไว้ในรูปเดียว */
export async function renderSheet(design: CardDesign, photos: Photos): Promise<HTMLCanvasElement> {
  const [front, back] = await Promise.all([renderFront(design, photos), renderBack(design)]);
  const pad = 72;
  const { canvas, ctx } = makeCanvas(CARD_W * 2 + pad * 3, CARD_H + pad * 2);
  ctx.fillStyle = "#FFD65C";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(front, pad, pad);
  ctx.drawImage(back, pad * 2 + CARD_W, pad);
  return canvas;
}
