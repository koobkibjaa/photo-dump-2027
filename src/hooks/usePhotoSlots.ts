import { useReducer } from "react";
import type { Photos, SlotCount } from "../types";

interface State {
  slots: SlotCount;
  photos: Photos;
  /** ช่องที่รูปถัดไปจะลง */
  active: number;
}

type Action =
  | { type: "add"; photos: string[] }
  | { type: "remove"; index: number }
  | { type: "select"; index: number }
  | { type: "resize"; slots: SlotCount };

function firstEmpty(photos: Photos, slots: number, fallback: number) {
  const i = photos.slice(0, slots).indexOf(null);
  return i === -1 ? Math.min(fallback, slots - 1) : i;
}

function reducer(state: State, action: Action): State {
  const { slots, active } = state;
  const photos = [...state.photos];
  switch (action.type) {
    case "add": {
      // ลงช่องที่เลือกก่อน ตามด้วยช่องว่าง แล้วจึงทับช่องที่มีรูปแล้ว
      const others = Array.from({ length: slots - 1 }, (_, i) => (active + 1 + i) % slots);
      const order = [
        active,
        ...others.filter((i) => !photos[i]),
        ...others.filter((i) => photos[i]),
      ];
      action.photos.slice(0, slots).forEach((src, i) => (photos[order[i]] = src));
      return { ...state, photos, active: firstEmpty(photos, slots, active) };
    }
    case "remove":
      photos[action.index] = null;
      return { ...state, photos, active: action.index };
    case "select":
      return { ...state, active: action.index };
    case "resize":
      // รูปในช่องที่ซ่อนยังเก็บไว้ เปลี่ยนกลับมาก็ยังอยู่
      return { ...state, slots: action.slots, active: firstEmpty(photos, action.slots, active) };
  }
}

export function usePhotoSlots(slots: SlotCount) {
  return useReducer(reducer, { slots, photos: Array<string | null>(6).fill(null), active: 0 });
}
