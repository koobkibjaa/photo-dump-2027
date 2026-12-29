import { useCallback, useEffect, useRef, useState } from "react";

type Status = "off" | "starting" | "on";

function explain(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError")
    return "ยังไม่ได้รับอนุญาตให้ใช้กล้อง เปิดสิทธิ์กล้องในการตั้งค่าเบราว์เซอร์แล้วลองใหม่ หรือเลือกรูปจากเครื่องแทน";
  if (name === "NotFoundError" || name === "OverconstrainedError")
    return "ไม่พบกล้องในอุปกรณ์นี้ เลือกรูปจากเครื่องแทนได้เลย";
  if (name === "NotReadableError")
    return "กล้องถูกแอปอื่นใช้อยู่ ปิดแอปนั้นแล้วลองใหม่ หรือเลือกรูปจากเครื่องแทน";
  return "เบราว์เซอร์นี้เปิดกล้องไม่ได้ เลือกรูปจากเครื่องแทน หรือเปิดหน้านี้ใน Safari / Chrome";
}

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  /** เพิ่มค่าทุกครั้งที่เปิด/ปิด เพื่อทิ้ง stream ที่ได้มาหลังผู้ใช้ปิดไปแล้ว */
  const session = useRef(0);
  const [status, setStatus] = useState<Status>("off");
  const [error, setError] = useState("");

  const stop = useCallback(() => {
    session.current++;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setStatus("off");
  }, []);

  const start = useCallback(async () => {
    const id = ++session.current;
    setError("");
    setStatus("starting");
    try {
      // mediaDevices ไม่มีใน http ธรรมดาและ in-app browser บางตัว
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      if (id !== session.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      setStatus("on");
    } catch (e) {
      if (id !== session.current) return;
      setStatus("off");
      setError(explain(e));
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (status !== "on" || !video) return;
    video.srcObject = streamRef.current;
    video.play().catch(() => undefined);
  }, [status]);

  useEffect(() => stop, [stop]);

  return { videoRef, status, error, start, stop };
}
