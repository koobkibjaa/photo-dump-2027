import { useState } from "react";
import { useCamera } from "../hooks/useCamera";
import { externalBrowserUrl, isInAppBrowser, isLine } from "../lib/browser";
import { FILM_CSS } from "../lib/filmFilter";
import { fileToPhoto } from "../lib/image";
import { getCells } from "../lib/layout";
import type { Photos, SlotCount } from "../types";
import { Camera } from "./Camera";
import { ImportButton } from "./ImportButton";

interface Props {
  slots: SlotCount;
  photos: Photos;
  active: number;
  film: boolean;
  onAdd: (photos: string[]) => void;
  onRemove: (index: number) => void;
  onSelect: (index: number) => void;
  onFilmChange: (film: boolean) => void;
}

export function PhotoStep({ slots, photos, active, film, onAdd, onRemove, onSelect, onFilmChange }: Props) {
  const camera = useCamera();
  const [importNote, setImportNote] = useState("");
  const [loading, setLoading] = useState(false);

  async function importFiles(files: File[]) {
    setLoading(true);
    const added: string[] = [];
    let failed = 0;
    // ทีละไฟล์ เพื่อไม่ให้มือถือหน่วยความจำเต็ม
    for (const file of files.slice(0, slots)) {
      try {
        added.push(await fileToPhoto(file));
      } catch {
        failed++;
      }
    }
    if (added.length) onAdd(added);
    const notes = [];
    if (failed) notes.push(`เปิดไม่ได้ ${failed} ไฟล์ ลองใช้รูป JPG หรือ PNG`);
    if (files.length > slots) notes.push(`การ์ดนี้มี ${slots} ช่อง จึงใช้ ${slots} รูปแรก`);
    setImportNote(notes.join(" / "));
    setLoading(false);
  }

  return (
    <>
      {camera.error && (
        <div role="alert" className="space-y-2 rounded-lg border-2 border-tomato bg-white p-3">
          <p>{camera.error}</p>
          <div className="flex flex-wrap gap-2">
            <ImportButton onFiles={importFiles} useNativeCamera>
              use phone camera
            </ImportButton>
            {isLine && (
              <a className="btn" href={externalBrowserUrl()}>
                open in browser
              </a>
            )}
          </div>
        </div>
      )}
      {isInAppBrowser && !camera.error && (
        <div className="space-y-2 rounded-lg bg-butter p-3">
          <p>
            คุณเปิดหน้านี้จากในแอป กล้องอาจใช้ไม่ได้ แนะนำให้กด upload เลือกรูปจากเครื่อง
            {!isLine && " หรือเปิดลิงก์นี้ใน Safari / Chrome"}
          </p>
          {isLine && (
            <a className="btn" href={externalBrowserUrl()}>
              open in browser
            </a>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <ImportButton onFiles={importFiles} className="btn-main px-2">
          {loading ? "กำลังใส่รูป…" : "upload"}
        </ImportButton>
        <button
          type="button"
          className="btn px-2"
          onClick={camera.start}
          disabled={camera.status !== "off"}
        >
          {camera.status === "starting" ? "กำลังเปิดกล้อง…" : camera.status === "on" ? "camera on" : "camera"}
        </button>
      </div>

      {importNote && <p role="status">{importNote}</p>}

      {camera.status === "on" && (
        <Camera
          camera={camera}
          film={film}
          cell={getCells(slots)[active]}
          slotNumber={active + 1}
          total={slots}
          onCapture={(photo) => {
            onAdd([photo]);
            // ครบทุกช่องแล้วปิดกล้องให้เห็นการ์ด
            if (photos.slice(0, slots).every((p, i) => p || i === active)) camera.stop();
          }}
        />
      )}

      <div>
        <ul className="grid grid-cols-6 gap-2">
          {photos.slice(0, slots).map((src, i) => (
            <li key={i} className="relative">
              <button
                type="button"
                aria-pressed={active === i}
                aria-label={`ช่องที่ ${i + 1}${src ? " มีรูปแล้ว แตะเพื่อเปลี่ยน" : " ว่าง"}`}
                onClick={() => onSelect(i)}
                className="grid aspect-square w-full place-items-center overflow-hidden rounded-lg border-2 border-line bg-white font-semibold aria-pressed:border-tomato aria-pressed:ring-2 aria-pressed:ring-tomato"
              >
                {src ? (
                  <img src={src} alt="" className="h-full w-full object-cover" style={{ filter: film ? FILM_CSS : undefined }} />
                ) : (
                  i + 1
                )}
              </button>
              {src && (
                <button
                  type="button"
                  aria-label={`ลบรูปช่องที่ ${i + 1}`}
                  onClick={() => onRemove(i)}
                  className="absolute -right-2 -top-2 grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-ink text-lg leading-none text-white"
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>

      <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-4">
        <span className="font-hand font-semibold">polaroid filter</span>
        <input
          type="checkbox"
          role="switch"
          checked={film}
          onChange={(e) => onFilmChange(e.target.checked)}
          className="relative h-8 w-14 shrink-0 cursor-pointer appearance-none rounded-full bg-ink-soft transition-colors before:absolute before:left-1 before:top-1 before:h-6 before:w-6 before:rounded-full before:bg-white before:transition-transform checked:bg-tomato checked:before:translate-x-6"
        />
      </label>
    </>
  );
}
