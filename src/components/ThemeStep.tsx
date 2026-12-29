import { useEffect, useState } from "react";
import { BACKS, FRAMES } from "../data/themes";
import { DEFAULT_DESIGN } from "../data/options";
import { renderBack, renderFront } from "../lib/renderCard";
import type { SlotCount } from "../types";
import { CanvasView } from "./CanvasView";
import { Segment } from "./Segment";

interface PickerProps {
  label: string;
  items: readonly { id: string; name: string }[];
  value: string;
  onChange: (id: string) => void;
  render: (id: string) => Promise<HTMLCanvasElement>;
  /** วาดภาพตัวอย่างใหม่เมื่อค่านี้เปลี่ยน */
  renderKey: string;
}

function ThumbnailPicker({ label, items, value, onChange, render, renderKey }: PickerProps) {
  const [thumbs, setThumbs] = useState<Record<string, HTMLCanvasElement>>({});
  useEffect(() => {
    let stale = false;
    (async () => {
      // ทีละภาพ เพื่อไม่จอง canvas ใหญ่พร้อมกันหลายผืนบนมือถือ
      for (const { id } of items) {
        try {
          const canvas = await render(id);
          if (stale) return;
          const small = document.createElement("canvas");
          small.width = 240;
          small.height = 336;
          small.getContext("2d")?.drawImage(canvas, 0, 0, 240, 336);
          setThumbs((t) => ({ ...t, [id]: small }));
        } catch (e) {
          console.error(`โหลดลาย ${id} ไม่สำเร็จ`, e);
        }
      }
    })();
    return () => {
      stale = true;
    };
    // render เปลี่ยนทุกครั้งที่วาดหน้า จึงใช้ renderKey แทน
  }, [items, renderKey]);

  return (
    <div role="group" aria-label={label} className="scroller -mx-5 flex items-start gap-4 overflow-x-auto px-5 pb-1 pt-2 wide:grid wide:grid-cols-3 wide:overflow-visible">
      {items.map(({ id, name }) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)} className="group w-20 shrink-0 text-center wide:w-auto">
          <CanvasView
            source={thumbs[id] ?? null}
            className="aspect-[5/7] w-full bg-white shadow-[0_1px_4px_rgb(20_30_60/0.4)] transition-transform group-aria-pressed:-rotate-3 group-aria-pressed:scale-105"
          />
          <span className="mt-2 block py-1 whitespace-nowrap font-hand text-lg leading-none group-aria-pressed:text-tomato group-aria-pressed:underline group-aria-pressed:decoration-wavy">{name}</span>
        </button>
      ))}
    </div>
  );
}

const SIDES = [
  { id: "front", name: "front" },
  { id: "back", name: "back" },
] as const;

interface Props {
  slots: SlotCount;
  frame: string;
  back: string;
  onFrame: (id: string) => void;
  onBack: (id: string) => void;
  /** พลิกการ์ดให้ตรงกับด้านที่กำลังเลือก */
  onSide: (side: "front" | "back") => void;
}

export function ThemeStep({ slots, frame, back, onFrame, onBack, onSide }: Props) {
  const [side, setSide] = useState<"front" | "back">("front");
  return (
    <div className="space-y-3">
      <Segment
        label="ด้านของการ์ด"
        options={SIDES}
        value={side}
        onChange={(s) => {
          setSide(s);
          onSide(s);
        }}
      />
      {side === "front" ? (
        <ThumbnailPicker
          key="front"
          label="กรอบด้านหน้า"
          items={FRAMES}
          value={frame}
          onChange={onFrame}
          render={(id) => renderFront({ slots, frame: id, film: false }, [])}
          renderKey={String(slots)}
        />
      ) : (
        <ThumbnailPicker
          key="back"
          label="ลายด้านหลัง"
          items={BACKS}
          value={back}
          onChange={onBack}
          render={(id) => renderBack({ ...DEFAULT_DESIGN, back: id, message: "" })}
          renderKey="back"
        />
      )}
    </div>
  );
}
