import type { CardDesign, Clip, Photos } from "../types";
import { CLIP_MS } from "./clip";
import { applyFilm } from "./filmFilter";
import { drawCover, makeCanvas } from "./image";
import { CARD_H, CARD_W, getCells } from "./layout";
import { renderFrontLayers } from "./renderCard";

const SCALE = 720 / CARD_W;
const FPS = 15;

/** MP4 ก่อน เพราะเซฟลงแอปรูปของ iPhone และส่งใน LINE ได้ */
const TYPES = ["video/mp4;codecs=avc1.42E01F", "video/mp4", "video/webm;codecs=vp9", "video/webm"];

const videoType =
  typeof MediaRecorder !== "undefined" && "captureStream" in HTMLCanvasElement.prototype
    ? TYPES.find((t) => MediaRecorder.isTypeSupported(t))
    : undefined;

export const canMakeVideo = videoType !== undefined;

const sleepUntil = (time: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, Math.max(0, time - performance.now())));

/** การ์ดด้านหน้าที่ทุกช่องขยับพร้อมกัน 3 วินาที ช่องที่ไม่มีคลิปเป็นภาพนิ่ง */
export async function makeCardVideo(design: CardDesign, photos: Photos, clips: (Clip | null)[]): Promise<File> {
  if (!videoType) throw new Error("video unsupported");
  const { under, over } = await renderFrontLayers(design, photos);
  const { canvas, ctx } = makeCanvas(CARD_W * SCALE, CARD_H * SCALE);

  const parts = getCells(design.slots).flatMap((cell, i) => {
    const clip = photos[i] ? clips[i] : null;
    if (!clip) return [];
    const w = Math.ceil(cell.w * SCALE);
    const h = Math.ceil(cell.h * SCALE);
    return [{ cell, clip, ...makeCanvas(w, h), w, h, last: -1 }];
  });

  /** เตรียมภาพของเวลานั้นไว้ในแต่ละช่อง */
  const prepare = (time: number) =>
    Promise.all(
      parts.map(async (part) => {
        let index = part.clip.findIndex((f) => f.at > time) - 1;
        if (index < 0) index = time < part.clip[0].at ? 0 : part.clip.length - 1;
        if (index === part.last) return;
        part.last = index;
        const bitmap = await createImageBitmap(part.clip[index].blob);
        drawCover(part.ctx, bitmap, 0, 0, part.w, part.h);
        bitmap.close();
        if (design.film) applyFilm(part.ctx, part.w, part.h);
      }),
    );

  const paint = () => {
    ctx.drawImage(under, 0, 0, canvas.width, canvas.height);
    for (const { cell, canvas: image } of parts)
      ctx.drawImage(image, cell.x * SCALE, cell.y * SCALE, cell.w * SCALE, cell.h * SCALE);
    ctx.drawImage(over, 0, 0, canvas.width, canvas.height);
  };

  await prepare(0);
  paint();
  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType: videoType, videoBitsPerSecond: 6_000_000 });
  const chunks: Blob[] = [];
  const stopped = new Promise<void>((resolve, reject) => {
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    recorder.onstop = () => resolve();
    recorder.onerror = () => reject(new Error("recording failed"));
  });
  const recording = new Promise<void>((resolve) => (recorder.onstart = () => resolve()));

  try {
    recorder.start();
    await Promise.race([recording, stopped]);
    const started = performance.now();
    const steps = Math.round((CLIP_MS / 1000) * FPS);
    for (let step = 0; step < steps; step++) {
      const time = (step * 1000) / FPS;
      await prepare(time);
      await sleepUntil(started + time);
      paint();
    }
    await sleepUntil(started + CLIP_MS);
    if (recorder.state !== "inactive") recorder.stop();
    await stopped;
  } finally {
    stream.getTracks().forEach((t) => t.stop());
  }

  const type = videoType.split(";")[0];
  const blob = new Blob(chunks, { type });
  if (!blob.size) throw new Error("empty video");
  return new File([blob], `newyear-2027-card.${type === "video/mp4" ? "mp4" : "webm"}`, { type });
}
