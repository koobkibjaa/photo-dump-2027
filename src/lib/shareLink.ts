import { DEFAULT_DESIGN, FONTS, INTROS, LIMITS, SLOT_OPTIONS } from "../data/options";
import { getBack, getFrame } from "../data/themes";
import type { CardDesign } from "../types";

const PARAM = "card";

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

export const createShareUrl = (design: CardDesign) => `${editorUrl()}?${PARAM}=${encode(design)}`;

export function readSharedCard(): { card: CardDesign | null; broken: boolean } {
  const raw = new URLSearchParams(location.search).get(PARAM);
  if (!raw) return { card: null, broken: false };
  const card = decode(raw);
  return { card, broken: !card };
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
