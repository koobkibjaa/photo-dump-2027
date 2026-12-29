import { useState } from "react";
import { FONTS, LIMITS, MOODS, TEXT_COLORS } from "../data/options";
import type { CardDesign } from "../types";
import { Segment } from "./Segment";

interface Props {
  design: CardDesign;
  onChange: (patch: Partial<CardDesign>) => void;
}

const VIEWS = [
  { id: "write", name: "write" },
  { id: "ideas", name: "ideas" },
  { id: "style", name: "style" },
] as const;
type View = (typeof VIEWS)[number]["id"];

export function MessageStep({ design, onChange }: Props) {
  const [view, setView] = useState<View>("write");
  return (
    <div className="space-y-3">
      <Segment label="ส่วนของข้อความ" options={VIEWS} value={view} onChange={setView} />
      {view === "write" && <Write design={design} onChange={onChange} />}
      {view === "ideas" && <Ideas design={design} onChange={onChange} />}
      {view === "style" && <Style design={design} onChange={onChange} />}
    </div>
  );
}

function Write({ design, onChange }: Props) {
  const { to, message, from, font, color } = design;
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <input
          className="field"
          aria-label="ถึง"
          value={to}
          maxLength={LIMITS.name}
          placeholder="to: ชื่อเพื่อน"
          onChange={(e) => onChange({ to: e.target.value })}
        />
        <input
          className="field"
          aria-label="จาก"
          value={from}
          maxLength={LIMITS.name}
          placeholder="from: ชื่อเรา"
          onChange={(e) => onChange({ from: e.target.value })}
        />
      </div>
      <div className="relative">
        <textarea
          className="field block resize-none pb-6 leading-relaxed wide:h-48"
          style={{ fontFamily: `"${font}"`, color, fontSize: 18 }}
          rows={2}
          aria-label="ข้อความ"
          value={message}
          maxLength={LIMITS.message}
          placeholder="พิมพ์อะไรถึงเพื่อนหน่อย"
          onChange={(e) => onChange({ message: e.target.value })}
        />
        <p className="pointer-events-none absolute bottom-1.5 right-3 text-sm text-ink-soft">
          {message.length}/{LIMITS.message}
        </p>
      </div>
    </>
  );
}

function Ideas({ design, onChange }: Props) {
  const [mood, setMood] = useState(0);
  return (
    <>
      <div className="scroller -mx-4 flex gap-2 overflow-x-auto px-4 py-1">
        {MOODS.map((m, i) => (
          <button key={m.name} type="button" className="choice shrink-0" aria-pressed={mood === i} onClick={() => setMood(i)}>
            {m.name}
          </button>
        ))}
      </div>
      <ul className="divide-y-2 divide-dashed divide-line">
        {MOODS[mood].messages.map((text) => (
          <li key={text}>
            <button
              type="button"
              className="w-full py-3 text-left hover:text-tomato aria-pressed:font-semibold aria-pressed:text-tomato"
              aria-pressed={design.message === text}
              onClick={() => onChange({ message: text })}
            >
              {text}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Style({ design, onChange }: Props) {
  const { font, color } = design;
  const isCustomColor = !TEXT_COLORS.some((c) => c.value === color);
  return (
    <>
      <div role="group" aria-label="ฟอนต์" className="scroller -mx-4 flex gap-2 overflow-x-auto px-4 py-1">
        {FONTS.map((f) => (
          <button
            key={f.id}
            type="button"
            className="choice shrink-0 text-lg"
            style={{ fontFamily: `"${f.id}"` }}
            aria-pressed={font === f.id}
            onClick={() => onChange({ font: f.id })}
          >
            {f.name}
          </button>
        ))}
      </div>
      <div role="group" aria-label="สีตัวอักษร" className="flex items-center justify-between gap-2 px-1 py-2 wide:justify-start wide:gap-4">
        {TEXT_COLORS.map((c) => (
          <button
            key={c.value}
            type="button"
            aria-label={c.name}
            title={c.name}
            aria-pressed={color === c.value}
            onClick={() => onChange({ color: c.value })}
            className="h-11 w-11 rounded-full border-4 border-white ring-2 ring-line aria-pressed:ring-4 aria-pressed:ring-ink"
            style={{ backgroundColor: c.value }}
          />
        ))}
        <input
          type="color"
          aria-label="เลือกสีเอง"
          title="เลือกสีเอง"
          value={color}
          onChange={(e) => onChange({ color: e.target.value })}
          className={`h-11 w-11 cursor-pointer rounded-lg bg-white p-1 ${isCustomColor ? "ring-4 ring-ink" : "ring-2 ring-line"}`}
        />
      </div>
    </>
  );
}
