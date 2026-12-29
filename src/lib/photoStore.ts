import { SUPABASE_KEY, SUPABASE_URL } from "../data/supabase";
import type { Photos, SlotCount } from "../types";
import { drawCover, loadImage, makeCanvas } from "./image";
import { getCells } from "./layout";

const OBJECTS = `${SUPABASE_URL.trim().replace(/\/+$/, "")}/storage/v1/object`;
const TIMEOUT = 30_000;

export const canStorePhotos = Boolean(SUPABASE_URL && SUPABASE_KEY);

/** ชุดรูปที่อัปโหลดแล้ว: id สุ่ม 128 บิต กับหมายเลขช่องที่มีรูป */
export interface PhotoSet {
  id: string;
  indexes: number[];
}

const path = (id: string, index: number) => `cards/${id}/${index}.jpg`;

/** ครอปให้เท่าช่องบนการ์ด ไฟล์จะเล็กและไม่ส่งส่วนที่ไม่ได้ใช้ออกไป */
async function toUpload(src: string, w: number, h: number): Promise<Blob> {
  const { canvas, ctx } = makeCanvas(w, h);
  drawCover(ctx, await loadImage(src), 0, 0, w, h);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("toBlob failed");
  return blob;
}

export async function uploadPhotos(photos: Photos, slots: SlotCount): Promise<PhotoSet> {
  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  const cells = getCells(slots);
  const indexes = cells.map((_, i) => i).filter((i) => photos[i]);
  const headers: Record<string, string> = {
    apikey: SUPABASE_KEY,
    "content-type": "image/jpeg",
    "cache-control": "max-age=3600",
  };
  // key รุ่นเก่าเป็น JWT ต้องส่งใน Authorization ด้วย ส่วน sb_publishable_ ห้ามส่ง
  if (SUPABASE_KEY.startsWith("eyJ")) headers.authorization = `Bearer ${SUPABASE_KEY}`;

  await Promise.all(
    indexes.map(async (i) => {
      const body = await toUpload(photos[i]!, cells[i].w, cells[i].h);
      const abort = new AbortController();
      const timer = window.setTimeout(() => abort.abort(), TIMEOUT);
      try {
        const res = await fetch(`${OBJECTS}/${path(id, i)}`, { method: "POST", headers, body, signal: abort.signal });
        if (!res.ok) throw new Error(`upload ${res.status}: ${await res.text()}`);
      } finally {
        window.clearTimeout(timer);
      }
    }),
  );
  return { id, indexes };
}

/** โหลดรูปของการ์ดที่ได้รับ ช่องที่โหลดไม่ได้จะเป็น null การ์ดยังเปิดได้ */
export async function fetchPhotos({ id, indexes }: PhotoSet): Promise<Photos> {
  const photos: Photos = Array(6).fill(null);
  await Promise.all(
    indexes.map(async (i) => {
      const url = `${OBJECTS}/public/${path(id, i)}`;
      const timeout = new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error("timeout")), TIMEOUT));
      try {
        await Promise.race([loadImage(url), timeout]);
        photos[i] = url;
      } catch {
        // รูปหมดอายุหรือเน็ตหลุด หน้าผู้รับจะแจ้งเอง
      }
    }),
  );
  return photos;
}

/** รูปแบบในลิงก์: <id>.<หมายเลขช่อง> เช่น ab12….0123 */
export const encodePhotoSet = ({ id, indexes }: PhotoSet) => `${id}.${indexes.join("")}`;

export function decodePhotoSet(raw: string | null, slots: SlotCount): PhotoSet | null {
  const match = raw?.match(/^([0-9a-f]{32})\.([0-5]{1,6})$/);
  if (!match || !canStorePhotos) return null;
  const indexes = [...new Set(match[2])].map(Number).filter((i) => i < slots);
  return { id: match[1], indexes };
}
