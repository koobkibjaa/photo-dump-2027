import { useState, type CSSProperties } from "react";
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
  const left = LIMITS.message - message.length;
  return (
    <div className="space-y-1">
      <NameField label="to" name="ถึง" placeholder="ชื่อเพื่อน" value={to} onChange={(v) => onChange({ to: v })} />
      <NameField label="from" name="จาก" placeholder="ชื่อเรา" value={from} onChange={(v) => onChange({ from: v })} />
      <textarea
        className="writing"
        style={{ fontFamily: `"${font}"`, color }}
        rows={2}
        aria-label="ข้อความ"
        value={message}
        maxLength={LIMITS.message}
        placeholder="พิมพ์อะไรถึงเพื่อนหน่อย"
        onChange={(e) => onChange({ message: e.target.value })}
      />
      {left <= 60 && <p className="text-right text-sm text-ink-soft">เหลืออีก {left} ตัวอักษร</p>}
    </div>
  );
}

interface NameFieldProps {
  label: string;
  name: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

function NameField({ label, name, placeholder, value, onChange }: NameFieldProps) {
  return (
    <label className="flex items-end gap-2">
      <span className="w-12 shrink-0 pb-1 font-hand text-[1.6rem] leading-none" aria-hidden="true">
        {label}
      </span>
      <input
        className="field"
        aria-label={name}
        value={value}
        maxLength={LIMITS.name}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function Ideas({ design, onChange }: Props) {
  const [mood, setMood] = useState(0);
  return (
    <>
      <div className="scroller -mx-5 flex gap-2 overflow-x-auto px-5 py-1">
        {MOODS.map((m, i) => (
          <button key={m.name} type="button" className="choice shrink-0" aria-pressed={mood === i} onClick={() => setMood(i)}>
            {m.name}
          </button>
        ))}
      </div>
      <ul className="pb-2">
        {MOODS[mood].messages.map((text) => (
          <li key={text}>
            <button
              type="button"
              className="w-full py-2 text-left hover:text-tomato aria-pressed:text-tomato aria-pressed:underline aria-pressed:decoration-wavy aria-pressed:underline-offset-4"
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
      <div role="group" aria-label="ฟอนต์" className="scroller -mx-5 flex gap-2 overflow-x-auto px-5 py-1">
        {FONTS.map((f) => (
          <button
            key={f.id}
            type="button"
            className="choice shrink-0 !text-xl"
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
            className="blot h-12 w-12"
            style={{ "--ink": c.value } as CSSProperties}
          />
        ))}
        <input
          type="color"
          aria-label="เลือกสีเอง"
          title="เลือกสีเอง"
          value={color}
          onChange={(e) => onChange({ color: e.target.value })}
          className={`h-11 w-11 cursor-pointer bg-transparent ${isCustomColor ? "circled p-2.5" : "p-1"}`}
        />
      </div>
    </>
  );
}
