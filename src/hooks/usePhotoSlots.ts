import { useReducer } from "react";
import type { Clip, Photos, Shot, SlotCount } from "../types";

interface State {
  slots: SlotCount;
  photos: Photos;
  clips: (Clip | null)[];
  /** ช่องที่รูปถัดไปจะลง */
  active: number;
}

type Action =
  | { type: "add"; shots: Shot[] }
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
  const clips = [...state.clips];
  switch (action.type) {
    case "add": {
      // ลงช่องที่เลือกก่อน ตามด้วยช่องว่าง แล้วจึงทับช่องที่มีรูปแล้ว
      const others = Array.from({ length: slots - 1 }, (_, i) => (active + 1 + i) % slots);
      const order = [
        active,
        ...others.filter((i) => !photos[i]),
        ...others.filter((i) => photos[i]),
      ];
      action.shots.slice(0, slots).forEach(({ photo, clip }, i) => {
        photos[order[i]] = photo;
        clips[order[i]] = clip;
      });
      return { ...state, photos, clips, active: firstEmpty(photos, slots, active) };
    }
    case "remove":
      photos[action.index] = null;
      clips[action.index] = null;
      return { ...state, photos, clips, active: action.index };
    case "select":
      return { ...state, active: action.index };
    case "resize":
      // รูปในช่องที่ซ่อนยังเก็บไว้ เปลี่ยนกลับมาก็ยังอยู่
      return { ...state, slots: action.slots, active: firstEmpty(photos, action.slots, active) };
  }
}

export function usePhotoSlots(slots: SlotCount) {
  return useReducer(reducer, {
    slots,
    photos: Array<string | null>(6).fill(null),
    clips: Array<Clip | null>(6).fill(null),
    active: 0,
  });
}
