import { useEffect, useRef, useState } from "react";
import { FILM_CSS } from "../lib/filmFilter";
import { videoToPhoto } from "../lib/image";
import type { useCamera } from "../hooks/useCamera";
import type { Rect } from "../types";

interface Props {
  camera: ReturnType<typeof useCamera>;
  film: boolean;
  /** ช่องที่กำลังจะถ่าย ใช้กำหนดสัดส่วนช่องมองภาพ */
  cell: Rect;
  slotNumber: number;
  total: number;
  onCapture: (photo: string) => void;
}

/** กล้องเต็มจอ */
export function Camera({ camera, film, cell, slotNumber, total, onCapture }: Props) {
  const { videoRef, stop } = camera;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [ready, setReady] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [shots, setShots] = useState(0);
  const capture = useRef(onCapture);
  capture.current = onCapture;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    if (count === null) return;
    const timer = window.setTimeout(() => {
      if (count > 1) {
        setCount(count - 1);
        return;
      }
      setCount(null);
      const video = videoRef.current;
      if (!video?.videoWidth) return;
      setShots((n) => n + 1);
      capture.current(videoToPhoto(video));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [count, videoRef]);

  return (
    <dialog ref={dialogRef} onClose={stop} aria-label="กล้อง" className="camera m-0 h-dvh max-h-none w-screen max-w-none bg-ink p-0 text-white">
      <div className="flex h-full flex-col px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <p className="font-display text-2xl">
            {slotNumber} / {total}
          </p>
          <button type="button" className="btn" onClick={() => dialogRef.current?.close()}>
            close
          </button>
        </div>
        <div className="viewfinder grid min-h-0 flex-1 place-items-center py-3">
          <div
            className="relative overflow-hidden bg-black"
            style={{ aspectRatio: `${cell.w} / ${cell.h}`, width: `min(100cqw, calc((100cqh - 24px) * ${cell.w / cell.h}))` }}
          >
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              onLoadedData={() => setReady(true)}
              className="h-full w-full -scale-x-100 object-cover"
              style={{ filter: film ? FILM_CSS : undefined }}
            />
            {count !== null && (
              <span
                className="absolute inset-0 grid place-items-center font-display text-9xl text-white [text-shadow:0_4px_20px_rgb(0_0_0/0.6)]"
                role="status"
              >
                {count}
              </span>
            )}
            {shots > 0 && <span key={shots} className="camera-flash pointer-events-none absolute inset-0 bg-white" />}
          </div>
        </div>
        <button
          type="button"
          aria-label={`ถ่ายช่องที่ ${slotNumber}`}
          disabled={!ready || count !== null}
          onClick={() => setCount(3)}
          className="mx-auto h-20 w-20 shrink-0 rounded-full border-[6px] border-white bg-tomato font-display text-lg transition-transform active:scale-90 disabled:opacity-50"
        >
          {count === null ? "snap" : "smile"}
        </button>
      </div>
    </dialog>
  );
}
