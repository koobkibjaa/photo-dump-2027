import { useEffect, useState } from "react";
import { renderLogo } from "../lib/lettering";
import { CanvasView } from "./CanvasView";

let pending: Promise<HTMLCanvasElement> | null = null;

export function Logo({ className = "h-[clamp(2.4rem,13vw,3.1rem)] wide:h-16" }: { className?: string }) {
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  useEffect(() => {
    let stale = false;
    pending ??= renderLogo();
    pending.then((c) => !stale && setCanvas(c)).catch(() => undefined);
    return () => {
      stale = true;
    };
  }, []);
  return (
    <span className="cutout inline-block align-top" role="img" aria-label="photo dump 2027">
      <CanvasView source={canvas} className={`w-auto ${className}`} />
    </span>
  );
}
