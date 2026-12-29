import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  onFiles: (files: File[]) => void;
  /** เปิดแอปกล้องของเครื่องโดยตรง ใช้ได้แม้ getUserMedia ถูกปิด */
  useNativeCamera?: boolean;
  className?: string;
}

export function ImportButton({ children, onFiles, useNativeCamera, className = "" }: Props) {
  return (
    <label className={`btn file-btn ${className}`}>
      {children}
      <input
        type="file"
        accept="image/*"
        multiple={!useNativeCamera}
        capture={useNativeCamera ? "user" : undefined}
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = ""; // ให้เลือกไฟล์เดิมซ้ำได้
          if (files.length) onFiles(files);
        }}
      />
    </label>
  );
}
