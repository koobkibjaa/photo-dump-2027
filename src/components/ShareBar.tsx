import { useRef, useState } from "react";
import { PHOTO_DAYS } from "../data/supabase";
import { isInAppBrowser } from "../lib/browser";
import { canStorePhotos, uploadPhotos, type PhotoSet } from "../lib/photoStore";
import { renderSheet } from "../lib/renderCard";
import { copyLater, copyText, createShareUrl } from "../lib/shareLink";
import type { CardDesign, Photos, SlotCount } from "../types";
import { SaveDialog } from "./SaveDialog";
import { Switch } from "./Switch";

interface Props {
  design: CardDesign;
  photos: Photos;
}

export function ShareBar({ design, photos }: Props) {
  const [status, setStatus] = useState("");
  const [manualLink, setManualLink] = useState("");
  const [busy, setBusy] = useState<"" | "png" | "link">("");
  const [dialogImage, setDialogImage] = useState("");
  const [sharePhotos, setSharePhotos] = useState(true);
  /** รูปชุดเดิมไม่ต้องอัปโหลดซ้ำเมื่อแก้แค่ข้อความ */
  const uploaded = useRef<{ photos: Photos; slots: SlotCount; set: PhotoSet } | null>(null);

  const hasPhotos = photos.slice(0, design.slots).some(Boolean);
  const withPhotos = canStorePhotos && hasPhotos && sharePhotos;

  async function savePng() {
    setBusy("png");
    setStatus("");
    try {
      const canvas = await renderSheet(design, photos);
      if (isInAppBrowser) {
        setDialogImage(canvas.toDataURL("image/png"));
        return;
      }
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("toBlob failed");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "newyear-2027-card.png";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setStatus("บันทึก PNG แล้ว มีทั้งด้านหน้าและด้านหลังในไฟล์เดียว");
    } catch (e) {
      console.error(e);
      setStatus("บันทึก PNG ไม่สำเร็จ ลองลดจำนวนรูปหรือปิดแท็บอื่นแล้วกดใหม่");
    } finally {
      setBusy("");
    }
  }

  async function getPhotoSet(): Promise<PhotoSet> {
    const last = uploaded.current;
    if (last && last.photos === photos && last.slots === design.slots) return last.set;
    const set = await uploadPhotos(photos, design.slots);
    uploaded.current = { photos, slots: design.slots, set };
    return set;
  }

  async function copyLink() {
    setBusy("link");
    setStatus("");
    setManualLink("");
    let failed = false;
    const makeUrl = async () => {
      if (!withPhotos) return createShareUrl(design);
      try {
        return createShareUrl(design, await getPhotoSet());
      } catch (e) {
        console.error(e);
        failed = true;
        return createShareUrl(design);
      }
    };
    const url = makeUrl();
    // ต้องเรียกทันทีในจังหวะที่กด ไม่เช่นนั้น iPhone จะไม่ยอมให้คัดลอกหลังรออัปโหลด
    const copied = await copyLater(url);
    if (!copied) setManualLink(await url);
    const next = copied ? "คัดลอกลิงก์แล้ว" : "ลิงก์พร้อมแล้ว กด copy ด้านล่าง";
    if (failed) setStatus(`อัปโหลดรูปไม่สำเร็จ ${next} แต่มีแค่ข้อความ เช็กเน็ตแล้วลองใหม่ หรือแนบไฟล์ PNG ไปด้วย`);
    else if (withPhotos) setStatus(`${next} มีรูปครบ ส่งให้เพื่อนได้เลย`);
    else setStatus(hasPhotos ? `${next} ลิงก์นี้ไม่มีรูป แนบไฟล์ PNG ไปด้วยนะ` : next);
    setBusy("");
  }

  return (
    <>
      {canStorePhotos && hasPhotos && (
        <div>
          <Switch label="put pics in link" checked={sharePhotos} onChange={setSharePhotos} />
          <p className="text-sm text-ink-soft">
            {sharePhotos
              ? `กด copy link แล้วรูปจะขึ้นออนไลน์ ใครมีลิงก์ก็ดูได้ และลบเองหลัง ${PHOTO_DAYS} วัน`
              : "รูปอยู่ในเครื่องคุณเท่านั้น ส่งไฟล์ PNG คู่กับลิงก์แทน"}
          </p>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="btn btn-main" onClick={savePng} disabled={busy !== ""}>
          {busy === "png" ? "saving…" : "save PNG"}
        </button>
        <button type="button" className="btn" onClick={copyLink} disabled={busy !== ""}>
          {busy === "link" ? (withPhotos ? "uploading…" : "copying…") : "copy link"}
        </button>
      </div>
      <p role="status" className={status ? "text-sm font-semibold" : "sr-only"}>
        {status}
      </p>
      {manualLink && (
        <div className="flex gap-2">
          <input readOnly className="field" value={manualLink} aria-label="ลิงก์การ์ด" onFocus={(e) => e.target.select()} />
          <button
            type="button"
            className="btn"
            onClick={async () => setStatus((await copyText(manualLink)) ? "คัดลอกลิงก์แล้ว" : "คัดลอกไม่ได้ กดค้างที่ลิงก์เพื่อคัดลอก")}
          >
            copy
          </button>
        </div>
      )}
      {!canStorePhotos && (
        <p className="text-sm text-ink-soft">
          <strong className="font-semibold text-ink">ลิงก์ไม่มีรูปถ่ายติดไปด้วย</strong>{" "}
          เพื่อนจะเห็นกรอบ โน้ต และแอนิเมชัน ถ้าอยากให้เห็นรูปด้วย ส่งไฟล์ PNG คู่กัน
        </p>
      )}
      {dialogImage && <SaveDialog image={dialogImage} onClose={() => setDialogImage("")} />}
    </>
  );
}
