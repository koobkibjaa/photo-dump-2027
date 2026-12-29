import { getBack, getFrame, type FrameTheme } from "../data/themes";
import type { CardDesign, Photos, Rect, SlotCount } from "../types";
import { applyFilm } from "./filmFilter";
import { drawCover, loadImage, makeCanvas } from "./image";
import { CARD_H, CARD_W, getCells } from "./layout";
import { displayFont, drawPainted, loadDisplayFont, paintText } from "./lettering";
import { wrapText } from "./text";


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
  const color = theme.inks?.[index % theme.inks.length] ?? theme.accent;
  ctx.font = displayFont(100);
  const m = ctx.measureText(label);
  const size = Math.min(cell.h * 0.95, (cell.w * 0.74 * 100) / m.width);
  drawPainted(ctx, paintText(label, Math.round(size), color), cell.x + cell.w / 2, cell.y + cell.h / 2, [-3, 2, 3, -2][index % 4]);
}

function drawCaption(ctx: CanvasRenderingContext2D, theme: FrameTheme) {
  const text = paintText(CAPTION, 74, theme.accent);
  if (theme.label) {
    // แถบกระดาษตัดมือ ขอบไม่ขนานกัน
    ctx.fillStyle = theme.label;
    ctx.beginPath();
    ctx.moveTo(222, 1370);
    ctx.lineTo(556, 1361);
    ctx.lineTo(866, 1353);
    ctx.lineTo(859, 1449);
    ctx.lineTo(512, 1463);
    ctx.lineTo(214, 1470);
    ctx.fill();
  }
  drawPainted(ctx, text, CARD_W / 2, 1412, theme.label ? -1.6 : 0);
}

type FrontDesign = Pick<CardDesign, "slots" | "frame" | "film">;

/** แยกชั้นใต้รูปกับชั้นทับรูป วิดีโอจะได้แทรกภาพเคลื่อนไหวไว้ตรงกลาง */
export async function renderFrontLayers(design: FrontDesign, photos: Photos) {
  const theme = getFrame(design.frame);
  const overlaySrc = theme.png[design.slots] ?? theme.png.any;
  const { canvas: under, ctx } = makeCanvas(CARD_W, CARD_H);
  const { canvas: over, ctx: overCtx } = makeCanvas(CARD_W, CARD_H);
  await loadDisplayFont();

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

/** ระยะบนด้านหลังการ์ด ขอบซ้ายขวาเท่ากัน fromRight หลบสติกเกอร์มุมล่างขวา */
const NOTE = { left: 132, right: CARD_W - 132, top: 356, bottom: 1356, fromRight: CARD_W - 290 };
const STAMP = { x: NOTE.right - 168, y: 116, w: 168, h: 200 };
const LEADING = 1.62;

/** ชื่อยาวให้ขึ้นบรรทัดสองก่อน ไม่ย่อจนอ่านไม่ออก */
function fitName(ctx: CanvasRenderingContext2D, text: string, font: string, maxWidth: number) {
  let size = 72;
  let lines: string[];
  do {
    ctx.font = `400 ${size}px "${font}"`;
    lines = wrapText(ctx, text, maxWidth);
    if (lines.length <= (size > 56 ? 1 : 2)) break;
    size -= 4;
  } while (size > 32);
  return { lines, size };
}

/** บีบความกว้างเท่าที่จำนวนบรรทัดไม่เพิ่ม บรรทัดสุดท้ายจะได้ไม่เหลือคำเดียว */
function balance(ctx: CanvasRenderingContext2D, text: string, lines: string[], maxWidth: number) {
  if (lines.length < 2 || lines.length > 7) return lines;
  let best = lines;
  for (let width = maxWidth - 20; width > maxWidth * 0.72; width -= 20) {
    const next = wrapText(ctx, text, width);
    if (next.length > lines.length) break;
    best = next;
  }
  return best;
}

function drawStamp(ctx: CanvasRenderingContext2D) {
  const { x, y, w, h } = STAMP;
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
  ctx.font = displayFont(86);
  ctx.fillText("20", x + w / 2, y + 62);
  ctx.fillText("27", x + w / 2, y + 140);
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
    loadDisplayFont(),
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

  ctx.fillStyle = design.color;
  ctx.textBaseline = "alphabetic";

  if (to) {
    // จัดกึ่งกลางแนวตั้งกับแสตมป์
    const { lines, size } = fitName(ctx, `to ${to}`, design.font, STAMP.x - 40 - NOTE.left);
    const lineHeight = size * 1.35;
    const first = STAMP.y + STAMP.h / 2 + size * 0.32 - ((lines.length - 1) * lineHeight) / 2;
    ctx.textAlign = "left";
    lines.forEach((line, i) => ctx.fillText(line, NOTE.left, first + i * lineHeight));
  }

  // from วางก่อน เพื่อรู้ว่าเหลือที่ให้ข้อความเท่าไร
  let bottom = NOTE.bottom;
  if (from) {
    const { lines, size } = fitName(ctx, `from ${from}`, design.font, NOTE.fromRight - NOTE.left);
    const lineHeight = size * 1.35;
    const first = NOTE.bottom - (lines.length - 1) * lineHeight;
    ctx.textAlign = "left";
    lines.forEach((line, i) => ctx.fillText(line, NOTE.left, first + i * lineHeight));
    bottom = first - size * 1.5;
  }

  const width = NOTE.right - NOTE.left;
  const height = bottom - NOTE.top;
  let size = 84;
  let lines = [""];
  for (; size > 26; size -= 2) {
    ctx.font = `400 ${size}px "${design.font}"`;
    lines = wrapText(ctx, message, width);
    if (lines.length * size * LEADING <= height) break;
  }
  lines = balance(ctx, message, lines, width);
  const lineHeight = size * LEADING;
  const rows = Math.floor(height / lineHeight);
  const baseline = (row: number) => NOTE.top + (row + 0.72) * lineHeight;

  if (theme.rule) {
    // เส้นบรรทัดเต็มพื้นที่ ข้อความสั้นจึงดูเหมือนจดหมาย ไม่ใช่ที่ว่าง
    ctx.strokeStyle = theme.rule;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let row = 0; row < rows; row++) {
      ctx.moveTo(NOTE.left, baseline(row) + size * 0.3);
      ctx.lineTo(NOTE.right, baseline(row) + size * 0.3);
    }
    ctx.stroke();
  }
  const skip = theme.rule ? 0 : Math.max(0, (rows - lines.length) * 0.35);
  ctx.textAlign = "left";
  lines.forEach((line, i) => ctx.fillText(line, NOTE.left, baseline(i + skip)));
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
