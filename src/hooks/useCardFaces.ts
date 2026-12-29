import { useEffect, useState } from "react";
import { renderBack, renderFront } from "../lib/renderCard";
import type { CardDesign, Photos } from "../types";

function useRendered(render: () => Promise<HTMLCanvasElement>, deps: unknown[]) {
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  useEffect(() => {
    let stale = false;
    render()
      .then((c) => !stale && setCanvas(c))
      .catch((e) => console.error("วาดการ์ดไม่สำเร็จ", e));
    return () => {
      stale = true;
    };
    // render สร้างใหม่ทุกครั้ง จึงผูกกับ deps ที่ส่งมาแทน
  }, deps);
  return canvas;
}

/** พรีวิวใช้ตัววาดเดียวกับไฟล์ PNG สิ่งที่เห็นจึงตรงกับไฟล์ที่บันทึก */
export function useCardFaces(design: CardDesign, photos: Photos) {
  const { slots, frame, film, back, to, message, from, font, color } = design;
  return {
    front: useRendered(() => renderFront(design, photos), [slots, frame, film, photos]),
    back: useRendered(() => renderBack(design), [back, to, message, from, font, color]),
  };
}
