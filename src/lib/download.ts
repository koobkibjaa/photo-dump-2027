export function downloadFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** บนมือถือเปิดหน้าแชร์ ซึ่งมีปุ่มบันทึกลงแอปรูป ต้องเรียกจากการแตะโดยตรง */
export async function shareFile(file: File): Promise<"shared" | "cancelled" | "unsupported"> {
  const data = { files: [file] };
  if (!matchMedia("(pointer: coarse)").matches || !navigator.canShare?.(data)) return "unsupported";
  try {
    await navigator.share(data);
    return "shared";
  } catch (e) {
    return e instanceof DOMException && e.name === "AbortError" ? "cancelled" : "unsupported";
  }
}
