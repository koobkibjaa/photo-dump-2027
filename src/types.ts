export type SlotCount = 2 | 3 | 4 | 6;
export type IntroAnim = "slot" | "envelope" | "pop";

/** ข้อมูลการ์ดทั้งหมดที่ใส่ลงลิงก์ได้ (ไม่รวมรูปถ่าย) */
export interface CardDesign {
  slots: SlotCount;
  frame: string;
  back: string;
  intro: IntroAnim;
  film: boolean;
  to: string;
  message: string;
  from: string;
  font: string;
  color: string;
}

/** รูปในแต่ละช่องเป็น data URL หรือ null เมื่อยังว่าง */
export type Photos = (string | null)[];

/** เฟรมจากกล้องระหว่างนับถอยหลัง at = มิลลิวินาทีจากเริ่มนับ */
export type Clip = { at: number; blob: Blob }[];

/** รูปหนึ่งช่อง clip มีเฉพาะรูปที่ถ่ายจากกล้องในเว็บ */
export interface Shot {
  photo: string;
  clip: Clip | null;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
