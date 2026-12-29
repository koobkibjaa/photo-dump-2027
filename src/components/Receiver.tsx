import { useState } from "react";
import { editorUrl } from "../lib/shareLink";
import type { CardDesign, Photos } from "../types";
import { FlipCard } from "./FlipCard";
import { Logo, Stage } from "./Stage";
import { Sticker } from "./Sticker";

const NO_PHOTOS: Photos = [];

/** หน้าที่ผู้รับเห็นเมื่อเปิดลิงก์ */
export function Receiver({ card }: { card: CardDesign }) {
  const [opened, setOpened] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const open = () => {
    setFlipped(false);
    setOpened((n) => n + 1);
  };

  return (
    <main className="flex h-dvh flex-col overflow-hidden">
      <Stage title={<Logo />} className="flex-1">
        {opened > 0 ? (
          <FlipCard
            design={card}
            photos={NO_PHOTOS}
            flipped={flipped}
            onFlip={() => setFlipped((f) => !f)}
            intro={card.intro}
            introKey={opened}
          />
        ) : (
          <div className="m-auto w-[min(86%,360px)] -rotate-2 bg-white px-5 pb-7 pt-3 text-center shadow-lg">
            <Sticker name="heart" className="mx-auto -mt-14 w-28" />
            <p className="font-display text-4xl leading-tight">u got mail</p>
            <p className="mb-5 mt-3 font-hand text-lg [overflow-wrap:anywhere]">
              {card.to && <>to {card.to}<br /></>}
              {card.from ? `${card.from} ส่งอะไรมาให้แหละ` : "มีคนส่งอะไรมาให้แหละ"}
            </p>
            <button type="button" className="btn btn-main px-8 text-xl" onClick={open}>
              open it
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
          <p>รูปถ่ายอยู่ในไฟล์ PNG ที่เพื่อนแนบมาในแชต</p>
        </div>
      )}
    </main>
  );
}
