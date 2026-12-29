import type { Rect, SlotCount } from "../types";
import {
  drawBerryDecor,
  drawCreamDecor,
  drawDots,
  drawGrid,
  drawLines,
  drawMidnightDecor,
} from "../lib/decor";
import {
  basketBase,
  basketStickers,
  denimBack,
  denimBase,
  denimStickers,
  fridgeBase,
  fridgeStickers,
  picnicBack,
  tomatoBase,
  tomatoStickers,
} from "../lib/scrapbook";

type Draw = (ctx: CanvasRenderingContext2D) => void;

export interface FrameTheme {
  id: string;
  name: string;
  base: string;
  accent: string;
  /** สีช่องที่ยังไม่มีรูป */
  cell: string;
  /** พื้นหลังใต้รูป */
  decor?: (ctx: CanvasRenderingContext2D, cells: Rect[]) => void;
  /** สติกเกอร์ที่แปะทับรูป */
  stickers?: Draw;
  /** สีกระดาษรองข้อความด้านล่าง ไม่ใส่ = พิมพ์ลงกรอบตรงๆ */
  label?: string;
  /** สีตัวอักษรในช่องว่าง วนตามลำดับช่อง ไม่ใส่ = ใช้ accent */
  inks?: string[];
  /** PNG โปร่งใสที่วางทับรูป แยกตามจำนวนช่อง หรือ any = ใช้กับทุกจำนวน */
  png: Partial<Record<SlotCount | "any", string>>;
}

export interface BackTheme {
  id: string;
  name: string;
  base: string;
  pattern?: Draw;
  /** สีเส้นบรรทัดใต้ข้อความ */
  rule?: string;
  png?: string;
}

const POP = ["#D9301F", "#2F8FA8", "#1F8A5B", "#F0A91B"];

const frames: FrameTheme[] = [
  { id: "tomato", name: "Tomato Girl", base: "#FFFFFF", accent: "#D9301F", cell: "#FFF3CF", decor: tomatoBase, stickers: tomatoStickers, label: "#FFFFFF", inks: POP, png: {} },
  { id: "denim", name: "Denim Days", base: "#33507F", accent: "#1F2F55", cell: "#EAF1FA", decor: denimBase, stickers: denimStickers, label: "#FFD65C", inks: POP, png: {} },
  { id: "basket", name: "Picnic Date", base: "#FFFFFF", accent: "#B51F18", cell: "#FFF8E3", decor: basketBase, stickers: basketStickers, label: "#FFFFFF", inks: POP, png: {} },
  { id: "fridge", name: "Midnight Snack", base: "#F7F0BE", accent: "#1F2F55", cell: "#FFFEF2", decor: fridgeBase, stickers: fridgeStickers, label: "#FFFFFF", inks: POP, png: {} },
  { id: "berry", name: "Berry Booth", base: "#F7C9D6", accent: "#A3123A", cell: "#FCE6EC", decor: drawBerryDecor, png: {} },
  { id: "cream", name: "Cream Film", base: "#F6EBD3", accent: "#7A4A21", cell: "#E9D8B6", decor: drawCreamDecor, png: {} },
  { id: "midnight", name: "Midnight Spark", base: "#1B2145", accent: "#FFCB45", cell: "#2D3566", decor: drawMidnightDecor, png: {} },
];

const backs: BackTheme[] = [
  { id: "picnic", name: "Picnic", base: "#FFFFFF", pattern: picnicBack, rule: "#F3CFC9" },
  { id: "denim", name: "Denim", base: "#33507F", pattern: denimBack, rule: "#CBD8EA" },
  { id: "grid", name: "Grid", base: "#FFFFFF", pattern: drawGrid },
  { id: "dots", name: "Dots", base: "#FFF6F8", pattern: drawDots },
  { id: "lines", name: "Stripes", base: "#FFFBEF", pattern: drawLines },
];

/*
 * PNG ที่วางใน src/assets/frames และ src/assets/backs ถูกหยิบมาใช้อัตโนมัติ
 *   frames/berry.png    ใช้แทนกรอบ berry ทุกจำนวนช่อง
 *   frames/berry-4.png  ใช้แทนเฉพาะแบบ 4 ช่อง
 *   frames/gold-4.png   id ใหม่ = เพิ่มตัวเลือกใหม่ชื่อ gold
 *   backs/dots.png      ใช้แทนลายจุด
 */
const framePngs = import.meta.glob<string>("../assets/frames/*.png", { eager: true, query: "?url", import: "default" });
const backPngs = import.meta.glob<string>("../assets/backs/*.png", { eager: true, query: "?url", import: "default" });

const baseName = (path: string) => path.split("/").pop()!.replace(/\.png$/, "");

for (const [path, url] of Object.entries(framePngs)) {
  const [, id, count] = baseName(path).match(/^(.+?)(?:-([2346]))?$/)!;
  let theme = frames.find((f) => f.id === id);
  if (!theme) {
    theme = { id, name: id, base: "#FFFFFF", accent: "#A3123A", cell: "#E7EEF0", png: {} };
    frames.push(theme);
  }
  theme.png[count ? (Number(count) as SlotCount) : "any"] = url;
}

for (const [path, url] of Object.entries(backPngs)) {
  const id = baseName(path);
  const theme = backs.find((b) => b.id === id);
  if (theme) Object.assign(theme, { png: url, rule: undefined });
  else backs.push({ id, name: id, base: "#FFFFFF", png: url });
}

export const FRAMES: readonly FrameTheme[] = frames;
export const BACKS: readonly BackTheme[] = backs;

export const getFrame = (id: string) => FRAMES.find((f) => f.id === id) ?? FRAMES[0];
export const getBack = (id: string) => BACKS.find((b) => b.id === id) ?? BACKS[0];
