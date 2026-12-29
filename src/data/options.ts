import type { CardDesign, IntroAnim, SlotCount } from "../types";

export const SLOT_OPTIONS: SlotCount[] = [2, 3, 4, 6];

export const LIMITS = { name: 40, message: 300 };

export const FONTS = [
  { id: "Mali", name: "doodle ลายมือ" },
  { id: "Sriracha", name: "marker ปากกา" },
  { id: "Itim", name: "bubbly กลมๆ" },
  { id: "Charm", name: "fancy อ่อนช้อย" },
  { id: "Anuphan", name: "clean เรียบๆ" },
];

export const TEXT_COLORS = [
  { value: "#1F2F55", name: "ยีนส์" },
  { value: "#D9301F", name: "มะเขือเทศ" },
  { value: "#1F7A4C", name: "ใบไม้" },
  { value: "#24788E", name: "ฟ้าทะเล" },
  { value: "#8A4B14", name: "น้ำตาล" },
];

export const INTROS: { id: IntroAnim; name: string }[] = [
  { id: "slot", name: "booth" },
  { id: "envelope", name: "envelope" },
  { id: "pop", name: "pop" },
];

export const MOODS = [
  {
    name: "soft",
    messages: [
      "new year, same us. ขอให้ปีนี้ยิ้มเยอะๆ แล้วก็อยู่ด้วยกันไปนานๆ นะ",
      "so proud of u! ปีที่ผ่านมาเก่งมากแล้ว ปีนี้ขอให้ใจดีกับตัวเองเยอะๆ",
      "ขอบคุณที่อยู่ด้วยกันมาทั้งปี ปีหน้าก็ stuck with me ต่อไปนะ",
    ],
  },
  {
    name: "lol",
    messages: [
      "new year, who dis? ล้อเล่น จำได้ดิ ยังไม่คืนตังค์เลย",
      "ขอให้ปีนี้เงินเข้าไวกว่าของลดราคา และตื่นทันคาบเช้าสักครั้ง",
      "2027 goals: กินให้อร่อย นอนให้พอ ที่เหลือค่อยว่ากัน",
    ],
  },
  {
    name: "luv",
    messages: [
      "my fav part of every year is u ปีนี้ก็ขอจองที่ข้างๆ เหมือนเดิมนะ",
      "love you from my head tomatoes ปีใหม่นี้มีเธอก็พอแล้ว",
    ],
  },
  {
    name: "grind",
    messages: [
      "main character year! ขอให้โปรเจกต์ผ่าน เกรดสวย แล้วได้นอนด้วย",
      "งานไม่หนัก เงินไม่ขาด สุขภาพไม่พัง let's get this bread",
    ],
  },
  {
    name: "ผู้ใหญ่",
    messages: [
      "Happy New Year 2027 ขอให้สุขภาพแข็งแรง มีความสุขทุกวัน อยู่กับลูกหลานไปนานๆ",
      "ขอบคุณสำหรับความเมตตาตลอดปีที่ผ่านมา ขอให้ปีใหม่นี้พบแต่เรื่องดีๆ",
    ],
  },
];

export const DEFAULT_DESIGN: CardDesign = {
  slots: 4,
  frame: "tomato",
  back: "picnic",
  intro: "slot",
  film: true,
  to: "",
  message: MOODS[0].messages[0],
  from: "",
  font: "Mali",
  color: TEXT_COLORS[0].value,
};
