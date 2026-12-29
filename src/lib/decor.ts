import { CARD_H, CARD_W } from "./layout";

type Ctx = CanvasRenderingContext2D;

/** รูฟิล์มสองข้าง */
export function drawCreamDecor(ctx: Ctx) {
  ctx.fillStyle = "#7A4A21";
  for (let y = 30; y < CARD_H - 30; y += 62) {
    for (const x of [20, CARD_W - 50]) {
      ctx.beginPath();
      ctx.roundRect(x, y, 30, 38, 7);
      ctx.fill();
    }
  }
}

/** ขอบหยักแบบผ้าม่านตู้ถ่ายรูป */
export function drawBerryDecor(ctx: Ctx) {
  ctx.fillStyle = "#A3123A";
  const r = 27;
  const scallop = (x: number, y: number) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  for (let i = 0; i <= 20; i++) {
    scallop((i * CARD_W) / 20, 0);
    scallop((i * CARD_W) / 20, CARD_H);
  }
  for (let i = 1; i < 28; i++) {
    scallop(0, (i * CARD_H) / 28);
    scallop(CARD_W, (i * CARD_H) / 28);
  }
}

function sparkle(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

/** ประกายไฟรอบขอบ ตำแหน่งคงที่ทุกครั้งที่วาด */
export function drawMidnightDecor(ctx: Ctx) {
  ctx.fillStyle = "#FFCB45";
  for (let i = 0; i < 26; i++) {
    const y = 40 + i * 57;
    const size = 8 + ((i * 7) % 5) * 5;
    sparkle(ctx, 36 + ((i * 13) % 9) - 4, y, size);
    sparkle(ctx, CARD_W - 36 + ((i * 11) % 9) - 4, y + 24, 8 + ((i * 3) % 5) * 5);
  }
  for (let i = 0; i < 14; i++) sparkle(ctx, 100 + i * 68, 36 + ((i * 5) % 7), 8 + ((i * 3) % 4) * 6);
}

export function drawGrid(ctx: Ctx) {
  ctx.strokeStyle = "#BCD6DE";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 54; x < CARD_W; x += 54) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CARD_H);
  }
  for (let y = 54; y < CARD_H; y += 54) {
    ctx.moveTo(0, y);
    ctx.lineTo(CARD_W, y);
  }
  ctx.stroke();
}

export function drawDots(ctx: Ctx) {
  ctx.fillStyle = "#F6CBD7";
  for (let row = 0, y = 27; y < CARD_H; y += 54, row++) {
    for (let x = row % 2 ? 54 : 27; x < CARD_W; x += 54) {
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawLines(ctx: Ctx) {
  ctx.strokeStyle = "#FBE7B2";
  ctx.lineWidth = 20;
  ctx.beginPath();
  for (let x = -CARD_H; x < CARD_W; x += 72) {
    ctx.moveTo(x, CARD_H);
    ctx.lineTo(x + CARD_H, 0);
  }
  ctx.stroke();
}
