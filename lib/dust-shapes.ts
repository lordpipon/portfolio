/**
 * Pictures the dust can form. Each one is painted in greyscale on a square
 * canvas: the brighter the paint, the more dust lands there.
 */
export type DustShape = "word" | "block" | "penguin" | "terminal";

type Ctx = CanvasRenderingContext2D;
const grey = (v: number) => `rgb(${v * 255} ${v * 255} ${v * 255})`;

/** Small repeatable noise, so the block has the same pixels on every visit. */
const noise = (x: number, y: number, seed: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

function block(ctx: Ctx, s: number) {
  const cells = 8;
  const w = s * 0.42;
  const h = w * 0.5;
  const depth = s * 0.48;
  const cx = s / 2;
  const top = s * 0.05;
  const face = (
    ox: number,
    oy: number,
    ax: number,
    ay: number,
    bx: number,
    by: number,
    shade: (i: number, j: number) => number,
  ) => {
    for (let i = 0; i < cells; i++)
      for (let j = 0; j < cells; j++) {
        const at = (u: number, v: number): [number, number] => [
          ox + (ax * u + bx * v) / cells,
          oy + (ay * u + by * v) / cells,
        ];
        ctx.fillStyle = grey(shade(i, j));
        ctx.beginPath();
        ctx.moveTo(...at(i + 0.06, j + 0.06));
        ctx.lineTo(...at(i + 0.94, j + 0.06));
        ctx.lineTo(...at(i + 0.94, j + 0.94));
        ctx.lineTo(...at(i + 0.06, j + 0.94));
        ctx.fill();
      }
  };
  // Grass on top, with an uneven fringe hanging over the dirt on both sides.
  face(cx, top, w, h, -w, h, (i, j) => 0.7 + 0.3 * noise(i, j, 1));
  const side = (seed: number, base: number) => (i: number, j: number) =>
    j < 1 + Math.floor(noise(i, 0, seed) * 2.4)
      ? base + 0.42
      : base + 0.2 * noise(i, j, seed);
  face(cx - w, top + h, w, h, 0, depth, side(2, 0.2));
  face(cx, top + h * 2, w, -h, 0, depth, side(3, 0.07));
}

function penguin(ctx: Ctx, s: number, dark: boolean) {
  const u = s / 100;
  const tone = (v: number) => grey(dark ? v : 1.08 - v);
  const oval = (x: number, y: number, rx: number, ry: number, v: number, rot = 0) => {
    ctx.fillStyle = tone(v);
    ctx.beginPath();
    ctx.ellipse(x * u, y * u, rx * u, ry * u, rot, 0, Math.PI * 2);
    ctx.fill();
  };
  oval(24, 60, 7, 22, 0.3, 0.35);
  oval(76, 60, 7, 22, 0.3, -0.35);
  oval(50, 62, 27, 32, 0.24);
  oval(50, 24, 17.5, 20, 0.24);
  oval(50, 66, 19, 25, 0.95);
  oval(43, 23, 5.4, 7.2, 1);
  oval(57, 23, 5.4, 7.2, 1);
  oval(44.6, 24.5, 2.3, 3.4, 0.08);
  oval(55.4, 24.5, 2.3, 3.4, 0.08);
  oval(50, 34, 9.5, 4.6, 0.72);
  oval(34, 93, 14, 5, 0.75, -0.12);
  oval(66, 93, 14, 5, 0.75, 0.12);
}

function terminal(ctx: Ctx, s: number) {
  const u = s / 100;
  const box = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.roundRect(x * u, y * u, w * u, h * u, r * u);
  };
  ctx.fillStyle = grey(0.1);
  box(3, 14, 94, 72, 6);
  ctx.fill();
  ctx.strokeStyle = grey(1);
  ctx.lineWidth = 2 * u;
  ctx.stroke();
  ctx.fillStyle = grey(0.8);
  ctx.fillRect(4 * u, 26 * u, 92 * u, 1.2 * u);
  for (const x of [11, 18, 25]) {
    ctx.beginPath();
    ctx.arc(x * u, 20.3 * u, 2 * u, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = ctx.strokeStyle = grey(1);
  ctx.lineWidth = 6 * u;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(17 * u, 41 * u);
  ctx.lineTo(32 * u, 53 * u);
  ctx.lineTo(17 * u, 65 * u);
  ctx.stroke();
  box(42, 62, 24, 6, 1.5);
  ctx.fill();
}

export function paintShape(
  shape: Exclude<DustShape, "word">,
  ctx: Ctx,
  size: number,
  dark: boolean,
) {
  if (shape === "block") block(ctx, size);
  else if (shape === "penguin") penguin(ctx, size, dark);
  else terminal(ctx, size);
}

/** Paints an element's text exactly where the browser laid it out. */
export function paintText(ctx: Ctx, element: HTMLElement, pad: number) {
  const box = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#fff";
  const ascent = ctx.measureText("x").fontBoundingBoxAscent;
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? "";
    for (let i = 0; i < text.length; i++) {
      if (!text[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const at = range.getBoundingClientRect();
      ctx.fillText(text[i], at.left - box.left + pad, at.top - box.top + pad + ascent);
    }
  }
}

/** Spreads `count` points over a painting, denser where it is brighter. */
export function scatter(ctx: Ctx, count: number): Float32Array {
  const { width, height } = ctx.canvas;
  const { data } = ctx.getImageData(0, 0, width, height);
  let total = 0;
  for (let i = 0; i < data.length; i += 4) total += data[i] * data[i + 3];
  const out = new Float32Array(count * 2);
  if (!total) return out;
  const step = total / count;
  const points: [number, number, number][] = [];
  // Uneven gaps keep faint areas from falling into visible rows.
  const gap = () => step * (0.15 + Math.random() * 1.7);
  let sum = 0;
  let next = gap();
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      sum += data[i] * data[i + 3];
      while (sum >= next && points.length < count) {
        sum -= next;
        next = gap();
        const px = x + Math.random();
        points.push([px, y + Math.random(), px + Math.random() * width * 0.12]);
      }
    }
  if (!points.length) return out;
  const found = points.length;
  while (points.length < count)
    points.push(points[Math.floor(Math.random() * found)]);
  // Left to right order, so a grain keeps its side when the picture changes.
  points.sort((a, b) => a[2] - b[2]);
  points.forEach(([x, y], i) => {
    out[i * 2] = x;
    out[i * 2 + 1] = y;
  });
  return out;
}
