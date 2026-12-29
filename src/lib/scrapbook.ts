import type { Rect } from "../types";
import { CARD_H, CARD_W } from "./layout";
import { placeSticker } from "./stickers";

type Ctx = CanvasRenderingContext2D;

function gingham(ctx: Ctx, r: Rect, size: number, color: string) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = color;
  for (let x = r.x; x < r.x + r.w; x += size * 2) ctx.fillRect(x, r.y, size, r.h);
  for (let y = r.y; y < r.y + r.h; y += size * 2) ctx.fillRect(r.x, y, r.w, size);
  ctx.restore();
}

function denim(ctx: Ctx, r: Rect) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();
  ctx.fillStyle = "#33507F";
  ctx.fillRect(r.x, r.y, r.w, r.h);
  // ลายทอเฉียง ความเข้มไม่เท่ากันแต่คงที่ทุกครั้งที่วาด
  for (let i = 0, x = r.x - r.h; x < r.x + r.w; x += 7, i++) {
    ctx.strokeStyle = i % 3 ? "rgb(255 255 255 / 0.09)" : "rgb(10 20 60 / 0.22)";
    ctx.lineWidth = 2 + (i % 2);
    ctx.beginPath();
    ctx.moveTo(x, r.y + r.h);
    ctx.lineTo(x + r.h, r.y);
    ctx.stroke();
  }
  ctx.restore();
}

function stitch(ctx: Ctx, r: Rect, color = "#F0B95A") {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.setLineDash([18, 13]);
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  ctx.restore();
}

const grow = (r: Rect, by: number): Rect => ({ x: r.x - by, y: r.y - by, w: r.w + by * 2, h: r.h + by * 2 });
const FULL: Rect = { x: 0, y: 0, w: CARD_W, h: CARD_H };

function mats(ctx: Ctx, cells: Rect[]) {
  ctx.fillStyle = "#FFFFFF";
  for (const c of cells) {
    const m = grow(c, 10);
    ctx.fillRect(m.x, m.y, m.w, m.h);
  }
}

function tape(ctx: Ctx, x: number, y: number, color: string, degrees: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.globalAlpha = 0.88;
  ctx.fillStyle = color;
  ctx.fillRect(-85, -22, 170, 44);
  ctx.restore();
}

export function tomatoBase(ctx: Ctx, cells: Rect[]) {
  gingham(ctx, FULL, 45, "#1F9A66");
  mats(ctx, cells);
}
export function tomatoStickers(ctx: Ctx) {
  tape(ctx, 540, 66, "#7CC4E8", -4);
  placeSticker(ctx, "tomato", 985, 100, 200, 14);
  placeSticker(ctx, "star", 62, 690, 130, -12);
  placeSticker(ctx, "tomato", 125, 1385, 240, -10);
  placeSticker(ctx, "cherry", 965, 1395, 210, 8);
}

export function denimBase(ctx: Ctx, cells: Rect[]) {
  gingham(ctx, { x: 0, y: 0, w: CARD_W, h: 756 }, 36, "#D9301F");
  gingham(ctx, { x: 0, y: 756, w: CARD_W, h: 756 }, 36, "#4A86C8");
  const panel = grow(FULL, -34);
  denim(ctx, panel);
  stitch(ctx, grow(panel, -14));
  for (const c of cells) stitch(ctx, grow(c, 7), "#FFFFFF");
}
export function denimStickers(ctx: Ctx) {
  placeSticker(ctx, "mushroom", 78, 90, 180, -14);
  placeSticker(ctx, "star", 1015, 700, 140, 10);
  placeSticker(ctx, "heart", 960, 1395, 220, 12);
  placeSticker(ctx, "tomato", 118, 1400, 180, -8);
}

export function basketBase(ctx: Ctx, cells: Rect[]) {
  gingham(ctx, FULL, 54, "#F5B82E");
  for (const c of cells) gingham(ctx, grow(c, 12), 12, "#D9301F");
}
export function basketStickers(ctx: Ctx) {
  placeSticker(ctx, "orange", 990, 95, 190, 10);
  placeSticker(ctx, "pin", 90, 80, 170, -30);
  placeSticker(ctx, "egg", 120, 1395, 220, -8);
  placeSticker(ctx, "cherry", 965, 1395, 200, 6);
}

export function fridgeBase(ctx: Ctx, cells: Rect[]) {
  ctx.fillStyle = "#C42A1E";
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  const glow = ctx.createRadialGradient(540, 60, 60, 540, 500, 1200);
  glow.addColorStop(0, "#FFFFF2");
  glow.addColorStop(0.5, "#F7F0BE");
  glow.addColorStop(1, "#D9CC86");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.roundRect(24, 24, CARD_W - 48, CARD_H - 48, 48);
  ctx.fill();
  // ชั้นวางอยู่ใต้รูปแต่ละแถว
  for (const y of new Set(cells.map((c) => c.y + c.h))) {
    ctx.fillStyle = "#8E98A8";
    ctx.fillRect(24, y + 2, CARD_W - 48, 18);
    ctx.fillStyle = "#E8EDF2";
    ctx.fillRect(24, y + 2, CARD_W - 48, 7);
  }
}
export function fridgeStickers(ctx: Ctx) {
  placeSticker(ctx, "orange", 80, 660, 150, -10);
  placeSticker(ctx, "tomato", 130, 1405, 200, -6);
  placeSticker(ctx, "egg", 955, 1400, 210, 10);
  placeSticker(ctx, "heart", 995, 95, 160, 12);
}

const PAPER = grow(FULL, -56);

function paper(ctx: Ctx) {
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(PAPER.x, PAPER.y, PAPER.w, PAPER.h);
}

export function picnicBack(ctx: Ctx) {
  gingham(ctx, FULL, 40, "#D9301F");
  paper(ctx);
  placeSticker(ctx, "tomato", 120, 1385, 220, -10);
}

export function denimBack(ctx: Ctx) {
  denim(ctx, FULL);
  paper(ctx);
  stitch(ctx, grow(PAPER, 24));
  placeSticker(ctx, "heart", 120, 1385, 210, -10);
}
