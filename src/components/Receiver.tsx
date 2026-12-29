import { useEffect, useState } from "react";
import { music } from "../lib/music";
import { fetchPhotos, type PhotoSet } from "../lib/photoStore";
import { editorUrl } from "../lib/shareLink";
import type { CardDesign, Photos } from "../types";
import { FlipCard } from "./FlipCard";
import { Logo } from "./Logo";
import { Stage } from "./Stage";
import { Sticker } from "./Sticker";

const NO_PHOTOS: Photos = [];

/** หน้าที่ผู้รับเห็นเมื่อเปิดลิงก์ */
export function Receiver({ card, photoSet }: { card: CardDesign; photoSet: PhotoSet | null }) {
  const [photos, setPhotos] = useState<Photos | null>(photoSet ? null : NO_PHOTOS);
  const [opened, setOpened] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (!photoSet) return;
    let stale = false;
    fetchPhotos(photoSet).then((p) => !stale && setPhotos(p));
    return () => {
      stale = true;
    };
  }, [photoSet]);

  const missing = photoSet !== null && photos !== null && photoSet.indexes.some((i) => !photos[i]);

  const open = () => {
    if (opened === 0) music.start();
    setFlipped(false);
    setOpened((n) => n + 1);
  };

  return (
    <main className="flex h-dvh flex-col overflow-hidden">
      <Stage title={<Logo />} className="flex-1">
        {opened > 0 ? (
          <FlipCard
            design={card}
            photos={photos ?? NO_PHOTOS}
            flipped={flipped}
            onFlip={() => setFlipped((f) => !f)}
            intro={card.intro}
            introKey={opened}
          />
        ) : (
          <div className="m-auto w-[min(86%,360px)] -rotate-2 scrap px-5 pb-8 pt-4 text-center">
            <Sticker name="heart" className="mx-auto -mt-14 w-28" />
            <p className="font-display text-5xl font-black leading-tight">u got mail</p>
            <p className="mb-5 mt-3 font-hand text-2xl leading-snug [overflow-wrap:anywhere]">
              {card.to && <>to {card.to}<br /></>}
              {card.from ? `${card.from} ส่งอะไรมาให้แหละ` : "มีคนส่งอะไรมาให้แหละ"}
            </p>
            <button type="button" className="btn btn-main px-9 text-3xl" onClick={open} disabled={!photos}>
              {photos ? "open it" : "loading pics…"}
            </button>
          </div>
        )}
      </Stage>
      {opened > 0 && (
        <div className="denim shrink-0 space-y-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-4 text-center text-white">
          <div className="flex justify-center gap-2">
            <button type="button" className="btn btn-butter" onClick={() => setFlipped((f) => !f)}>
              {flipped ? "see front" : "read note"}
            </button>
            <button type="button" className="btn" onClick={open}>
              replay
            </button>
            <a className="btn" href={editorUrl()}>
              make mine
            </a>
          </div>
          {!photoSet && <p>รูปถ่ายอยู่ในไฟล์ PNG ที่เพื่อนแนบมาในแชต</p>}
          {missing && <p role="alert">รูปบางส่วนโหลดไม่ได้หรือหมดอายุแล้ว ลองรีเฟรช หรือขอไฟล์ PNG จากเพื่อน</p>}
        </div>
      )}
    </main>
  );
}
