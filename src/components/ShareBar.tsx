import { useState } from "react";
import { isInAppBrowser } from "../lib/browser";
import { renderSheet } from "../lib/renderCard";
import { copyText, createShareUrl } from "../lib/shareLink";
import type { CardDesign, Photos } from "../types";
import { SaveDialog } from "./SaveDialog";

interface Props {
  design: CardDesign;
  photos: Photos;
}

export function ShareBar({ design, photos }: Props) {
  const [status, setStatus] = useState("");
  const [manualLink, setManualLink] = useState("");
  const [saving, setSaving] = useState(false);
  const [dialogImage, setDialogImage] = useState("");

  async function savePng() {
    setSaving(true);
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
      setSaving(false);
    }
  }

  async function copyLink() {
    const url = createShareUrl(design);
    const ok = await copyText(url);
    setManualLink(ok ? "" : url);
    setStatus(ok ? "คัดลอกลิงก์แล้ว อย่าลืมแนบไฟล์ PNG ไปด้วยถ้าอยากให้เห็นรูป" : "คัดลอกอัตโนมัติไม่ได้ กดค้างที่ลิงก์ด้านล่างเพื่อคัดลอก");
  }

  return (
    <>
      <div className="space-y-3 ">
        <p role="status" className={status ? "text-sm" : "sr-only"}>
          {status}
        </p>
        {manualLink && (
          <input readOnly className="field" value={manualLink} aria-label="ลิงก์การ์ด" onFocus={(e) => e.target.select()} />
        )}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn btn-main" onClick={savePng} disabled={saving}>
            {saving ? "saving…" : "save PNG"}
          </button>
          <button type="button" className="btn" onClick={copyLink}>
            copy link
          </button>
        </div>
      </div>
      <p className="text-sm text-ink-soft">
        <strong className="font-semibold text-ink">ลิงก์ไม่มีรูปถ่ายติดไปด้วย</strong>{" "}
        เพื่อนจะเห็นกรอบ โน้ต และแอนิเมชัน ถ้าอยากให้เห็นรูปด้วย ส่งไฟล์ PNG คู่กัน
      </p>
      {dialogImage && <SaveDialog image={dialogImage} onClose={() => setDialogImage("")} />}
    </>
  );
}
