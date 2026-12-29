import { DEFAULT_DESIGN, FONTS, INTROS, LIMITS, SLOT_OPTIONS } from "../data/options";
import { getBack, getFrame } from "../data/themes";
import type { CardDesign } from "../types";
import { decodePhotoSet, encodePhotoSet, type PhotoSet } from "./photoStore";

const PARAM = "card";
const PHOTOS_PARAM = "pics";

/** base64url: ไม่มี + / = ที่แอปแชตหรือ URLSearchParams ทำให้เพี้ยน */
function encode(design: CardDesign): string {
  const bytes = new TextEncoder().encode(JSON.stringify(design));
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** ข้อมูลใน URL แก้ไขได้จากภายนอก จึงตรวจทุกค่าก่อนใช้ */
function decode(raw: string): CardDesign | null {
  try {
    const binary = atob(raw.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const data: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    if (typeof data !== "object" || data === null) return null;
    const d = data as Record<string, unknown>;
    const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
    return {
      slots: SLOT_OPTIONS.find((n) => n === d.slots) ?? DEFAULT_DESIGN.slots,
      frame: getFrame(String(d.frame)).id,
      back: getBack(String(d.back)).id,
      intro: INTROS.find((i) => i.id === d.intro)?.id ?? DEFAULT_DESIGN.intro,
      film: d.film !== false,
      to: text(d.to, LIMITS.name),
      message: text(d.message, LIMITS.message),
      from: text(d.from, LIMITS.name),
      font: FONTS.find((f) => f.id === d.font)?.id ?? DEFAULT_DESIGN.font,
      color: /^#[0-9a-f]{6}$/i.test(String(d.color)) ? String(d.color) : DEFAULT_DESIGN.color,
    };
  } catch {
    return null;
  }
}

export const editorUrl = () => `${location.origin}${location.pathname}`;

export const createShareUrl = (design: CardDesign, photos?: PhotoSet) =>
  `${editorUrl()}?${PARAM}=${encode(design)}${photos ? `&${PHOTOS_PARAM}=${encodePhotoSet(photos)}` : ""}`;

export function readSharedCard(): { card: CardDesign | null; photos: PhotoSet | null; broken: boolean } {
  const params = new URLSearchParams(location.search);
  const raw = params.get(PARAM);
  if (!raw) return { card: null, photos: null, broken: false };
  const card = decode(raw);
  return { card, photos: card && decodePhotoSet(params.get(PHOTOS_PARAM), card.slots), broken: !card };
}

/** คัดลอกข้อความที่ยังรอผลอยู่ โดยจองสิทธิ์คลิปบอร์ดไว้ตั้งแต่ตอนกดปุ่ม */
export async function copyLater(text: Promise<string>): Promise<boolean> {
  if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
    try {
      const blob = text.then((t) => new Blob([t], { type: "text/plain" }));
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
      return true;
    } catch {
      // ลองวิธีธรรมดาต่อ
    }
  }
  return copyText(await text);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // in-app browser บางตัวไม่ให้ใช้ Clipboard API
    const area = document.createElement("textarea");
    area.value = text;
    area.style.cssText = "position:fixed;top:0;opacity:0";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}
