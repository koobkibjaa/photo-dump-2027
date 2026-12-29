const NO_LINE_START = /^[ๆฯ!?.,:;)\]”"'…]+$/;

/** แยกคำไทยด้วย Intl.Segmenter เพราะภาษาไทยไม่เว้นวรรคระหว่างคำ */
function splitWords(text: string): string[] {
  if (!("Segmenter" in Intl)) return splitGraphemes(text);
  const words: string[] = [];
  for (const { segment } of new Intl.Segmenter("th", { granularity: "word" }).segment(text)) {
    if (words.length && NO_LINE_START.test(segment)) words[words.length - 1] += segment;
    else words.push(segment);
  }
  return words;
}

/** แยกเป็นตัวอักษรโดยไม่ให้สระและวรรณยุกต์หลุดจากพยัญชนะ */
function splitGraphemes(text: string): string[] {
  return text.match(/[\s\S][\p{M}\u0E33]*/gu) ?? [];
}

export function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    const push = (piece: string) => {
      if (line && ctx.measureText((line + piece).trimEnd()).width > maxWidth) {
        lines.push(line.trimEnd());
        line = piece.trimStart();
      } else {
        line += piece;
      }
    };
    for (const word of splitWords(paragraph)) {
      if (ctx.measureText(word).width > maxWidth) splitGraphemes(word).forEach(push);
      else push(word);
    }
    lines.push(line.trimEnd());
  }
  return lines;
}

/** ย่อขนาดตัวอักษรจนข้อความบรรทัดเดียวไม่เกินความกว้าง */
export function fitLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  font: string,
  size: number,
  maxWidth: number,
) {
  do {
    ctx.font = `400 ${size}px "${font}"`;
    size -= 2;
  } while (size > 20 && ctx.measureText(text).width > maxWidth);
}
