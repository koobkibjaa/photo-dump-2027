import type { CardDesign, IntroAnim, Photos } from "../types";
import { useCardFaces } from "../hooks/useCardFaces";
import { CanvasView } from "./CanvasView";

interface Props {
  design: CardDesign;
  photos: Photos;
  flipped: boolean;
  onFlip: () => void;
  intro: IntroAnim;
  /** เปลี่ยนค่าเพื่อเล่นแอนิเมชันใหม่ */
  introKey: number;
}

export function FlipCard({ design, photos, flipped, onFlip, intro, introKey }: Props) {
  const { front, back } = useCardFaces(design, photos);
  const backText = [
    design.to && `ถึง ${design.to}`,
    design.message,
    design.from && `จาก ${design.from}`,
  ]
    .filter(Boolean)
    .join(" ");
  const label = flipped
    ? `ด้านหลังการ์ด: ${backText} แตะเพื่อดูด้านหน้า`
    : "ด้านหน้าการ์ด happy new year 2027 แตะเพื่ออ่านด้านหลัง";

  return (
    <div key={introKey} className={`card-stage intro-${intro}`}>
      <span className="booth-slit" />
      <span className="envelope envelope-back" />
      <span className="envelope envelope-flap" />
      <button type="button" className="card-3d" onClick={onFlip} aria-label={label}>
        <span className={`card-inner ${flipped ? "flipped" : ""}`}>
          <CanvasView source={front} className="card-face" />
          <CanvasView source={back} className="card-face back" />
        </span>
      </button>
      <span className="envelope envelope-pocket" />
    </div>
  );
}
