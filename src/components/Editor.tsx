import { useCallback, useState } from "react";
import { DEFAULT_DESIGN, INTROS } from "../data/options";
import { usePhotoSlots } from "../hooks/usePhotoSlots";
import type { CardDesign, IntroAnim, SlotCount } from "../types";
import { FlipCard } from "./FlipCard";
import { MessageStep } from "./MessageStep";
import { PhotoStep } from "./PhotoStep";
import { Segment } from "./Segment";
import { ShareBar } from "./ShareBar";
import { SlotPicker } from "./SlotPicker";
import { Logo } from "./Logo";
import { Stage } from "./Stage";
import { StartScreen } from "./StartScreen";
import { ThemeStep } from "./ThemeStep";

const TABS = [
  { id: "grid", name: "grid" },
  { id: "pics", name: "pics" },
  { id: "frame", name: "frame" },
  { id: "note", name: "note" },
  { id: "send", name: "send" },
] as const;
type Tab = (typeof TABS)[number]["id"];

/** หน้าทำการ์ด: พอดีหนึ่งจอ การ์ดอยู่บน แผงเครื่องมืออยู่ล่าง */
export function Editor({ brokenLink }: { brokenLink: boolean }) {
  const [design, setDesign] = useState<CardDesign>(DEFAULT_DESIGN);
  const [{ photos, clips, active }, dispatch] = usePhotoSlots(design.slots);
  const [flipped, setFlipped] = useState(false);
  const [introKey, setIntroKey] = useState(0);
  const [tab, setTab] = useState<Tab>("grid");
  const [started, setStarted] = useState(false);
  const [showBroken, setShowBroken] = useState(brokenLink);

  /** แก้การ์ดแล้วพลิกไปด้านที่เปลี่ยน */
  const update = (patch: Partial<CardDesign>, side: "front" | "back") => {
    setDesign((d) => ({ ...d, ...patch }));
    setFlipped(side === "back");
  };

  const changeSlots = (slots: SlotCount) => {
    update({ slots }, "front");
    dispatch({ type: "resize", slots });
  };

  const playIntro = (intro: IntroAnim) => {
    update({ intro }, "front");
    setIntroKey((k) => k + 1);
  };

  /** ม่านเปิดแล้วการ์ดไหลออกจากตู้พอดี */
  const enter = useCallback(() => {
    setStarted(true);
    setIntroKey((k) => k + 1);
  }, []);

  const openTab = (next: Tab) => {
    setTab(next);
    setFlipped(next === "note");
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden wide:grid wide:grid-cols-[minmax(0,1fr)_minmax(340px,440px)]">
      {!started && <StartScreen onDone={enter} />}
      <Stage title={<Logo />} className="flex-1">
        <FlipCard
          design={design}
          photos={photos}
          flipped={flipped}
          onFlip={() => setFlipped((f) => !f)}
          intro={design.intro}
          introKey={introKey}
        />
        <button type="button" className="round-btn absolute bottom-3 left-3" aria-label="เล่นแอนิเมชันอีกครั้ง" onClick={() => playIntro(design.intro)}>
          replay
        </button>
        <button type="button" className="round-btn absolute bottom-3 right-3" aria-label="พลิกการ์ด" onClick={() => setFlipped((f) => !f)}>
          flip
        </button>
      </Stage>

      <main className="flex h-[clamp(250px,42dvh,350px)] shrink-0 flex-col-reverse wide:h-auto wide:min-h-0 wide:flex-col">
        <nav aria-label="ขั้นตอน" className="denim shrink-0 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-3 wide:py-4">
          <ul className="flex gap-1">
            {TABS.map((t) => (
              <li key={t.id} className="flex-1">
                <button type="button" className="tab" aria-current={tab === t.id ? "step" : undefined} onClick={() => openTab(t.id)}>
                  {t.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div key={tab} className="min-h-0 flex-1 notebook space-y-3 overflow-y-auto overscroll-contain px-5 py-3 wide:py-6">
          {showBroken && (
            <div role="alert" className="flex items-center gap-3 note">
              <p className="flex-1">ลิงก์การ์ดไม่สมบูรณ์จึงเปิดไม่ได้ ขอให้เพื่อนคัดลอกลิงก์มาใหม่</p>
              <button type="button" className="btn" onClick={() => setShowBroken(false)}>
                ok
              </button>
            </div>
          )}
          {tab === "grid" && (
            <>
              <p>อยากได้กี่รูปในการ์ดเดียว</p>
              <SlotPicker value={design.slots} onChange={changeSlots} />
            </>
          )}
          {tab === "pics" && (
            <PhotoStep
              slots={design.slots}
              photos={photos}
              active={active}
              film={design.film}
              onAdd={(added) => {
                dispatch({ type: "add", shots: added });
                setFlipped(false);
              }}
              onRemove={(index) => dispatch({ type: "remove", index })}
              onSelect={(index) => dispatch({ type: "select", index })}
              onFilmChange={(film) => update({ film }, "front")}
            />
          )}
          {tab === "frame" && (
            <ThemeStep
              slots={design.slots}
              frame={design.frame}
              back={design.back}
              onFrame={(frame) => update({ frame }, "front")}
              onBack={(back) => update({ back }, "back")}
              onSide={(side) => setFlipped(side === "back")}
            />
          )}
          {tab === "note" && <MessageStep design={design} onChange={(patch) => update(patch, "back")} />}
          {tab === "send" && (
            <>
              <ShareBar design={design} photos={photos} clips={clips} />
              <p>ให้การ์ดเปิดตัวแบบไหน</p>
              <Segment label="แอนิเมชันเปิดตัว" options={INTROS} value={design.intro} onChange={playIntro} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
