import { useEffect, useRef, useState } from "react";
import { music } from "../lib/music";
import { Logo } from "./Stage";
import { Sticker } from "./Sticker";

/** ต้องนานเท่า curtain-* ใน index.css */
const OPEN_MS = 1300;

/** หิมะ ตำแหน่งคงที่แต่กระจายพอให้ดูสุ่ม */
const FLAKES = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  size: 5 + ((i * 7) % 4) * 3,
  duration: `${6 + ((i * 5) % 6)}s`,
  delay: `${-((i * 1.7) % 11)}s`,
}));

/** ม่านตู้ถ่ายรูปก่อนเข้าเว็บ การแตะ start ยังเป็นจังหวะที่เบราว์เซอร์ยอมให้เปิดเพลง */
export function StartScreen({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    if (!opening) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(onDone, reduced ? 0 : OPEN_MS);
    return () => window.clearTimeout(timer);
  }, [opening, onDone]);

  const start = () => {
    if (opening) return;
    music.start();
    setOpening(true);
  };

  return (
    <dialog
      ref={ref}
      aria-label="photo dump 2027"
      onCancel={(e) => {
        e.preventDefault();
        start();
      }}
      className={`start m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-ink ${opening ? "opening" : ""}`}
    >
      <div className="curtain curtain-left" />
      <div className="curtain curtain-right" />
      <div className="snow" aria-hidden="true">
        {FLAKES.map((f, i) => (
          <i key={i} style={{ left: f.left, width: f.size, height: f.size, animationDuration: f.duration, animationDelay: f.delay }} />
        ))}
      </div>
      <div className="start-content relative flex h-full flex-col items-center justify-center gap-8 px-4">
        <div className="relative rounded-sm bg-white px-6 pb-7 pt-9 shadow-lg -rotate-2">
          <Sticker name="mushroom" className="absolute -left-7 -top-10 w-20 -rotate-12" />
          <Sticker name="star" className="absolute -right-6 -top-7 w-16 rotate-12" />
          <Sticker name="cherry" className="absolute -bottom-9 -right-4 w-20" />
          <h2 className="text-center">
            <Logo />
          </h2>
        </div>
        <button type="button" className="btn btn-butter min-h-[60px] rounded-full px-12 font-display text-3xl font-normal shadow-lg active:scale-95" onClick={start}>
          start
        </button>
      </div>
    </dialog>
  );
}
