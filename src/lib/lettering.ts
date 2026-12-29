import { roughen } from "./texture";

export const DISPLAY = "Londrina Solid";
export const displayFont = (size: number) => `900 ${size}px "${DISPLAY}"`;

export const loadDisplayFont = () => document.fonts.load(displayFont(40), "photo 2027").catch(() => undefined);

const cache = new Map<string, HTMLCanvasElement>();

/** ตัวหนังสือแบบระบายสีโปสเตอร์: ขอบไม่คม หมึกไม่เรียบ border = ขอบกระดาษที่ตัดเหลือไว้ */
export function paintText(text: string, size: number, color: string, border = 0): HTMLCanvasElement {
  const key = `${text}|${size}|${color}|${border}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const make = () => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    ctx.font = displayFont(size);
    const m = ctx.measureText(text);
    const pad = Math.ceil(border + size * 0.06 + 4);
    const left = Math.ceil(m.actualBoundingBoxLeft);
    const up = Math.ceil(m.actualBoundingBoxAscent);
    canvas.width = left + Math.ceil(m.actualBoundingBoxRight) + pad * 2;
    canvas.height = up + Math.ceil(m.actualBoundingBoxDescent) + pad * 2;
    ctx.font = displayFont(size);
    return { canvas, ctx, x: left + pad, y: up + pad };
  };

  const ink = make();
  ink.ctx.fillStyle = color;
  ink.ctx.fillText(text, ink.x, ink.y);
  let result = roughen(ink.canvas, Math.max(1, size * 0.014), Math.max(6, size * 0.06), 0.3);

  if (border) {
    const paper = make();
    paper.ctx.strokeStyle = "#FFFFFF";
    paper.ctx.lineWidth = border * 2;
    paper.ctx.lineJoin = "bevel";
    paper.ctx.strokeText(text, paper.x, paper.y);
    result = stack(roughen(paper.canvas, border * 0.45, border * 2.6, 0.04), result);
  }
  cache.set(key, result);
  if (cache.size > 60) cache.delete(cache.keys().next().value!);
  return result;
}

function stack(bottom: HTMLCanvasElement, top: HTMLCanvasElement) {
  bottom.getContext("2d")!.drawImage(top, 0, 0);
  return bottom;
}

/** วาดกึ่งกลางที่จุดที่กำหนด */
export function drawPainted(ctx: CanvasRenderingContext2D, image: HTMLCanvasElement, x: number, y: number, degrees = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.drawImage(image, -image.width / 2, -image.height / 2);
  ctx.restore();
}

/** โลโก้: ตัวอักษรตัดแปะทีละตัว เอียงและขนาดไม่เท่ากัน */
export async function renderLogo(): Promise<HTMLCanvasElement> {
  await loadDisplayFont();
  const letters: [string, number, string, number, number][] = [
    ...[..."photo"].map((c, i) => [c, 104, "#1F2F55", [-4, 2, -2, 3, -3][i], [2, -3, 2, 0, 3][i]] as [string, number, string, number, number]),
    [" ", 0, "", 0, 0],
    ...[..."dump"].map((c, i) => [c, 104, "#1F2F55", [3, -2, 2, -4][i], [-2, 3, 0, 4][i]] as [string, number, string, number, number]),
    [" ", 0, "", 0, 0],
    ["2", 168, "#D9301F", -7, 2],
    ["0", 156, "#2F8FA8", 4, -4],
    ["2", 164, "#1F8A5B", -3, 4],
    ["7", 172, "#F0A91B", 7, -2],
  ];
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 200;
  const ctx = canvas.getContext("2d")!;
  ctx.shadowColor = "rgb(20 30 60 / 0.35)";
  ctx.shadowOffsetY = 3;
  ctx.shadowBlur = 3;
  const baseline = 158;
  let x = 14;
  for (const [char, size, color, tilt, shift] of letters) {
    if (char === " ") {
      x += 26;
      continue;
    }
    const image = paintText(char, size, color, 11);
    // p ห้อยใต้บรรทัด จึงเลื่อนลงตามส่วนที่ห้อย
    const drop = char === "p" ? size * 0.17 : 0;
    drawPainted(ctx, image, x + image.width / 2, baseline + 15 + drop - image.height / 2 + shift, tilt);
    x += image.width - 36;
  }
  const trimmed = document.createElement("canvas");
  trimmed.width = Math.ceil(x + 24);
  trimmed.height = canvas.height;
  trimmed.getContext("2d")!.drawImage(canvas, 0, 0);
  return trimmed;
}
