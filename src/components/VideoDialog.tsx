import { useEffect, useRef, useState } from "react";
import { externalBrowserUrl, isInAppBrowser, isLine } from "../lib/browser";
import { downloadFile, shareFile } from "../lib/download";

interface Props {
  file: File;
  onClose: () => void;
}

/** พรีวิววิดีโอ มีปุ่มเซฟแยก เพราะ iPhone ให้เปิดหน้าแชร์ได้เฉพาะตอนแตะ */
export function VideoDialog({ file, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  async function save() {
    const result = await shareFile(file);
    if (result === "cancelled") return;
    if (result === "unsupported") downloadFile(file, file.name);
    setStatus("เซฟวิดีโอแล้ว");
  }

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="video-title" className="w-[min(92vw,380px)] rounded-lg p-4 text-ink backdrop:bg-ink/80">
      <h2 id="video-title" className="mb-3 text-center font-display text-2xl">
        it moves!
      </h2>
      {url && <video src={url} autoPlay loop muted playsInline controls={isInAppBrowser} className="mx-auto max-h-[58dvh]" />}
      {isInAppBrowser && (
        <p className="mt-3 text-sm">
          ถ้ากดเซฟแล้วไม่มีอะไรเกิดขึ้น แอปนี้ไม่ให้เซฟวิดีโอ ต้องเปิดเว็บใน Safari / Chrome แล้วถ่ายใหม่
          {isLine && (
            <>
              {" "}
              <a className="font-semibold text-tomato underline" href={externalBrowserUrl()}>
                open in browser
              </a>
            </>
          )}
        </p>
      )}
      <p role="status" className="mt-2 text-center text-sm font-semibold">
        {status}
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button type="button" className="btn btn-main" onClick={save}>
          save
        </button>
        <button type="button" className="btn" onClick={() => ref.current?.close()}>
          close
        </button>
      </div>
    </dialog>
  );
}
