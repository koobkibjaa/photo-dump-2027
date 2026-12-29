import type { Rect, SlotCount } from "../types";

/** ขนาดการ์ดหนึ่งด้าน (5:7) พิกัดทุกอย่างในแอปอิงจากค่านี้ */
export const CARD_W = 1080;
export const CARD_H = 1512;

const X = 72;
const Y = 72;
const W = 936;
const H = 1260;
const GAP = 24;

/** จำนวนช่องต่อแถว ไล่จากบนลงล่าง พร้อมความสูงของแถว */
const ROWS: Record<SlotCount, { cols: number; h: number }[]> = {
  2: [{ cols: 1, h: 618 }, { cols: 1, h: 618 }],
  3: [{ cols: 1, h: 700 }, { cols: 2, h: H - GAP - 700 }],
  4: [{ cols: 2, h: 618 }, { cols: 2, h: 618 }],
  6: [{ cols: 2, h: 404 }, { cols: 2, h: 404 }, { cols: 2, h: 404 }],
};

export function getCells(slots: SlotCount): Rect[] {
  const cells: Rect[] = [];
  let y = Y;
  for (const { cols, h } of ROWS[slots]) {
    const w = (W - GAP * (cols - 1)) / cols;
    for (let c = 0; c < cols; c++) cells.push({ x: X + c * (w + GAP), y, w, h });
    y += h + GAP;
  }
  return cells;
}
