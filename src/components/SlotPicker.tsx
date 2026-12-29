import { SLOT_OPTIONS } from "../data/options";
import { CARD_H, CARD_W, getCells } from "../lib/layout";
import type { SlotCount } from "../types";

interface Props {
  value: SlotCount;
  onChange: (slots: SlotCount) => void;
}

export function SlotPicker({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {SLOT_OPTIONS.map((n) => (
        <button
          key={n}
          type="button"
          className="choice whitespace-nowrap !px-1 !py-2 flex flex-col items-center gap-1"
          aria-pressed={value === n}
          onClick={() => onChange(n)}
        >
          <svg viewBox={`0 0 ${CARD_W} ${CARD_H}`} className="h-14 fill-current" aria-hidden="true">
            {getCells(n).map((c, i) => (
              <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} rx="30" />
            ))}
          </svg>
          {n} pics
        </button>
      ))}
    </div>
  );
}
