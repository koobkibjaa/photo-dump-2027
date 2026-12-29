# photo dump 2027

เว็บทำการ์ดปีใหม่แนว photobooth สแครปบุ๊ก ทำงานในเบราว์เซอร์ทั้งหมด ไม่มี backend

```bash
npm install
npm run dev      # เปิดระหว่างพัฒนา
npm run build    # ได้ไฟล์ static ใน dist/
```

## Deploy

**เร็วสุด:** `npm run build` แล้วลากโฟลเดอร์ `dist` ไปวางที่ https://app.netlify.com/drop

**อัปเดตอัตโนมัติ:** push ขึ้น GitHub แล้ว import โปรเจกต์ใน Vercel หรือ Netlify

ค่าที่ใช้: build command `npm run build`, output/publish directory `dist` ไม่ต้องตั้ง environment variable

กล้องทำงานเฉพาะบน HTTPS หรือ localhost ถ้าเปิดจากมือถือผ่าน IP ในวง LAN (http) กล้องจะเปิดไม่ได้

## ใส่กรอบและลายหลังเป็น PNG

วางไฟล์แล้ว build ใหม่ ไม่ต้องแก้โค้ด ทุกไฟล์ขนาด **1080 × 1512 px**

| ไฟล์ | ผลลัพธ์ |
| --- | --- |
| `src/assets/frames/berry-4.png` | แทนกรอบ Berry Booth เฉพาะแบบ 4 รูป |
| `src/assets/frames/berry.png` | แทนกรอบ berry ทุกจำนวนรูปที่ไม่มีไฟล์เฉพาะ |
| `src/assets/frames/gold-4.png` | เพิ่มกรอบใหม่ชื่อ gold |
| `src/assets/backs/dots.png` | แทนลายจุดด้านหลัง |
| `src/assets/backs/party.png` | เพิ่มลายหลังใหม่ชื่อ party |

id ที่มีอยู่: กรอบ `tomato` `denim` `basket` `fridge` `berry` `cream` `midnight` และลายหลัง `picnic` `denim` `grid` `dots` `lines`

กรอบวางทับบนรูปถ่าย **ช่องรูปจึงต้องเจาะโปร่งใส** ตามตำแหน่งนี้ (x, y, กว้าง, สูง) เมื่อใช้ PNG แอปจะไม่วาดข้อความ "happy new year 2027" และสติกเกอร์ให้ ใส่มาในไฟล์ได้เลย

| จำนวน | ช่องรูป |
| --- | --- |
| 2 | (72, 72, 936, 618) (72, 714, 936, 618) |
| 3 | (72, 72, 936, 700) (72, 796, 456, 536) (552, 796, 456, 536) |
| 4 | (72, 72, 456, 618) (552, 72, 456, 618) (72, 714, 456, 618) (552, 714, 456, 618) |
| 6 | x = 72 และ 552, y = 72, 500 และ 928 ทุกช่อง 456 × 404 |

ลายหลังไม่ต้องโปร่งใส เว้นที่ให้ข้อความ: "to" แถว y ≈ 220, คำอวยพร y 350–1210, "from" แถว y ≈ 1370 ระยะขอบซ้ายขวา 108

ชื่อที่แสดง สี และลำดับแก้ได้ใน `src/data/themes.ts` ส่วนคำอวยพรสำเร็จรูป ฟอนต์ และสีอยู่ใน `src/data/options.ts`

## ลิงก์การ์ด

ลิงก์เก็บข้อความ ธีม ฟอนต์ สี และแอนิเมชันไว้ใน `?card=` แต่ไม่มีรูปถ่าย ต้องส่งไฟล์ PNG คู่กัน ข้อความในลิงก์ไม่ได้เข้ารหัสลับ ใครได้ลิงก์ก็อ่านได้

## โครงสร้าง

- `src/components/` หน้าจอ (`Editor` คนทำการ์ด, `Receiver` คนรับ)
- `src/lib/renderCard.ts` ตัววาดการ์ด ใช้ร่วมกันทั้งพรีวิวและ PNG
- `src/lib/filmFilter.ts` โทนฟิล์มแบบคำนวณพิกเซล เพราะ Safari ไม่รองรับ `ctx.filter`
- `src/lib/scrapbook.ts`, `src/lib/stickers.ts` ลายผ้าและสติกเกอร์ที่วาดด้วยโค้ด
- `src/hooks/` กล้อง ช่องรูป และการวาดซ้ำ
- `src/data/` ตัวเลือกทั้งหมด
