import { useSyncExternalStore } from "react";
import { music } from "../lib/music";

export function MusicButton() {
  const on = useSyncExternalStore(music.subscribe, music.isOn);
  return (
    <button
      type="button"
      aria-label="เพลงพื้นหลัง"
      aria-pressed={on}
      onClick={music.toggle}
      className="absolute right-2 top-[max(0.4rem,env(safe-area-inset-top))] z-20 grid h-11 w-11 place-items-center rounded-full border-4 border-white bg-white text-ink shadow-md aria-pressed:bg-butter"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 18V6l10-2v12" />
        <circle cx="6.5" cy="18" r="2.5" fill="currentColor" />
        <circle cx="16.5" cy="16" r="2.5" fill="currentColor" />
        {!on && <path d="M3 3l18 18" stroke="#D9301F" strokeWidth="3" />}
      </svg>
    </button>
  );
}
