import type { ReactNode } from "react";
import { MusicButton } from "./MusicButton";
import { Sticker } from "./Sticker";

interface Props {
  title: ReactNode;
  children: ReactNode;
  className?: string;
}

/** พื้นผ้าลายสก็อต ชื่อด้านบน และการ์ดที่ย่อขยายให้พอดีพื้นที่ที่เหลือ */
export function Stage({ title, children, className = "" }: Props) {
  return (
    <section className={`stage relative flex min-h-0 flex-col overflow-hidden ${className}`}>
      <h1 className="relative z-10 shrink-0 px-3 pb-1 pt-[max(0.5rem,env(safe-area-inset-top))] text-center">{title}</h1>
      <MusicButton />
      <Sticker name="tomato" className="absolute -left-7 top-[38%] w-24 -rotate-12 wide:left-[6%] wide:w-36" />
      <Sticker name="star" className="absolute -right-4 top-[22%] w-16 rotate-12 wide:right-[8%] wide:w-24" />
      <div className="stage-floor relative flex min-h-0 flex-1 flex-col items-center">{children}</div>
    </section>
  );
}

const DIGITS = [
  ["2", "#D9301F", "-rotate-6"],
  ["0", "#2F8FA8", "rotate-3"],
  ["2", "#1F8A5B", "-rotate-3"],
  ["7", "#F0A91B", "rotate-6"],
];

export function Logo() {
  return (
    <span className="cutout inline-flex items-center gap-2 whitespace-nowrap font-display text-[clamp(1.1rem,6vw,1.5rem)] leading-none wide:text-4xl" aria-label="photo dump 2027">
      photo dump
      <span className="flex text-[1.6em]" aria-hidden="true">
        {DIGITS.map(([digit, color, tilt], i) => (
          <span key={i} className={`inline-block ${tilt}`} style={{ color }}>
            {digit}
          </span>
        ))}
      </span>
    </span>
  );
}
