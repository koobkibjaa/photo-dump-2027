import type { Clip } from "../types";
import { makeCanvas } from "./image";

export const CLIP_MS = 3000;
const FPS = 15;
/** ด้านสั้นของเฟรม พอสำหรับวิดีโอกว้าง 720 และไม่กินหน่วยความจำมือถือ */
const MIN_SIDE = 540;

/** เก็บภาพจากกล้องเป็นเฟรม JPEG ระหว่างนับถอยหลัง */
export function recordClip(video: HTMLVideoElement) {
  const started = performance.now();
  const frames: Promise<{ at: number; blob: Blob } | null>[] = [];
  const { canvas, ctx } = makeCanvas(1, 1);
  let pending = 0;

  const grab = () => {
    // เครื่องช้าให้ข้ามเฟรมแทนการสะสมงาน
    if (!video.videoWidth || pending > 3) return;
    const scale = Math.min(1, MIN_SIDE / Math.min(video.videoWidth, video.videoHeight));
    const w = Math.round(video.videoWidth * scale);
    const h = Math.round(video.videoHeight * scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(-1, 0, 0, 1, w, 0); // กลับซ้ายขวาเหมือนรูปนิ่ง
    ctx.drawImage(video, 0, 0, w, h);
    const at = performance.now() - started;
    pending++;
    frames.push(
      new Promise((resolve) =>
        canvas.toBlob(
          (blob) => {
            pending--;
            resolve(blob && { at, blob });
          },
          "image/jpeg",
          0.8,
        ),
      ),
    );
  };
  grab();
  const timer = window.setInterval(grab, 1000 / FPS);

  return {
    cancel: () => window.clearInterval(timer),
    finish: async (): Promise<Clip | null> => {
      window.clearInterval(timer);
      const clip = (await Promise.all(frames)).filter((f) => f !== null);
      return clip.length > 1 ? clip : null;
    },
  };
}
