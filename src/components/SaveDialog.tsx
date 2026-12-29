import { useEffect, useRef } from "react";

interface Props {
  image: string;
  onClose: () => void;
}

/** ใช้ใน in-app browser ที่สั่งดาวน์โหลดไฟล์ไม่ได้ ให้กดค้างที่รูปแทน */
export function SaveDialog({ image, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="save-title"
      className="w-[min(92vw,720px)] space-y-3 rounded-lg p-4 text-ink backdrop:bg-ink/80"
    >
      <h2 id="save-title" className="text-xl font-semibold">
        กดค้างที่รูปเพื่อบันทึก
      </h2>
      <img src={image} alt="การ์ดด้านหน้าและด้านหลัง" className="w-full" />
      <p>ถ้ากดค้างแล้วไม่มีเมนูบันทึก ให้เปิดหน้านี้ใน Safari หรือ Chrome</p>
      <button type="button" className="btn w-full" onClick={() => ref.current?.close()}>
        ปิด
      </button>
    </dialog>
  );
}
