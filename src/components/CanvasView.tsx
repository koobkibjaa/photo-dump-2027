import { useEffect, useRef } from "react";

interface Props {
  source: HTMLCanvasElement | null;
  className?: string;
}

/** คัดลอกภาพจาก canvas ที่วาดไว้แล้วมาแสดง */
export function CanvasView({ source, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !source) return;
    canvas.width = source.width;
    canvas.height = source.height;
    canvas.getContext("2d")?.drawImage(source, 0, 0);
  }, [source]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
