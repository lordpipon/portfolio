/** Where the dots of a text go, and how wide each may get. */
export type TextDots = {
  count: number;
  /** Page coordinates. */
  x: Float32Array;
  y: Float32Array;
  /** Room for the dot, already smaller along the edges of a letter. */
  room: Float32Array;
  fontSize: number;
};

const SCALE = 2;
const PAD = 12;
const SAMPLES = 5;

/**
 * Splits an element's text into a grid of dots, read from where the browser
 * laid it out. Every letter gets its own grid that fits its outline exactly,
 * so stems have clean edges on both sides.
 */
export function textDots(element: HTMLElement, spacing: number): TextDots | null {
  const box = element.getBoundingClientRect();
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil((box.width + PAD * 2) * SCALE);
  canvas.height = Math.ceil((box.height + PAD * 2) * SCALE);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  const style = getComputedStyle(element);
  ctx.scale(SCALE, SCALE);
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#fff";
  const { fontBoundingBoxAscent: ascent, actualBoundingBoxAscent: middle } = ctx.measureText("x");
  const tall = middle / Math.max(1, Math.round(middle / spacing));

  const letters: { left: number; right: number; top: number; bottom: number; base: number }[] = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? "";
    for (let i = 0; i < text.length; i++) {
      if (!text[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const at = range.getBoundingClientRect();
      const x = at.left - box.left + PAD;
      const base = at.top - box.top + PAD + ascent;
      const shape = ctx.measureText(text[i]);
      ctx.fillText(text[i], x, base);
      letters.push({
        left: x - shape.actualBoundingBoxLeft,
        right: x + shape.actualBoundingBoxRight,
        top: base - shape.actualBoundingBoxAscent,
        bottom: base + shape.actualBoundingBoxDescent,
        base,
      });
    }
  }
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const inkAt = (x: number, y: number) => {
    const px = Math.floor(x * SCALE);
    const py = Math.floor(y * SCALE);
    return px < 0 || py < 0 || px >= width || py >= height ? 0 : data[(py * width + px) * 4 + 3];
  };

  const xs: number[] = [];
  const ys: number[] = [];
  const rooms: number[] = [];
  const pageX = box.left + window.scrollX - PAD;
  const pageY = box.top + window.scrollY - PAD;
  for (const { left, right, top, bottom, base } of letters) {
    const columns = Math.max(1, Math.round((right - left) / spacing));
    const wide = (right - left) / columns;
    const first = Math.floor((top - base) / tall + 0.02);
    const last = Math.ceil((bottom - base) / tall - 0.02);
    for (let row = first; row < last; row++)
      for (let column = 0; column < columns; column++) {
        let ink = 0;
        for (let a = 0; a < SAMPLES; a++)
          for (let b = 0; b < SAMPLES; b++)
            ink += inkAt(
              left + (column + (a + 0.5) / SAMPLES) * wide,
              base + (row + (b + 0.5) / SAMPLES) * tall,
            );
        const cover = ink / (255 * SAMPLES * SAMPLES);
        if (cover < 0.12) continue;
        xs.push(pageX + left + (column + 0.5) * wide);
        ys.push(pageY + base + (row + 0.5) * tall);
        rooms.push(Math.min(wide, tall) * Math.sqrt(cover));
      }
  }
  return {
    count: xs.length,
    x: Float32Array.from(xs),
    y: Float32Array.from(ys),
    room: Float32Array.from(rooms),
    fontSize: parseFloat(style.fontSize),
  };
}
