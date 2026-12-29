import { getSticker, type StickerName } from "../lib/stickers";
import { CanvasView } from "./CanvasView";

export function Sticker({ name, className = "" }: { name: StickerName; className?: string }) {
  return <CanvasView source={getSticker(name)} className={`pointer-events-none ${className}`} />;
}
