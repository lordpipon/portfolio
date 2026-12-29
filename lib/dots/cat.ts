/**
 * The cat, as something that can be asked how bright it is at any spot.
 * Its picture stores brightness for dark pages in red, ink for light pages in
 * green, and how far each spot sticks out in blue.
 */
export type Cat = {
  /** Height divided by width. */
  ratio: number;
  /** Whether the cat, looking anywhere, can ever cover this spot. */
  covers: (u: number, v: number) => boolean;
  /** 0 to 1, for a spot between 0 and 1 from the top left. */
  at: (u: number, v: number, mood: Mood) => number;
};

export type Mood = {
  dark: boolean;
  /** Where it looks, -1 to 1 each way. */
  lookX: number;
  lookY: number;
  /** How closed the eyes are, 0 to 1. */
  blink: number;
  /** How far each ear is flicked. */
  leftEar: number;
  rightEar: number;
  /** Rises and falls with every breath. */
  breath: number;
};

/** Middle and radius of the eyes, as shares of the picture. */
const EYES = [
  { x: 0.353, y: 0.326, w: 0.054, h: 0.05 },
  { x: 0.66, y: 0.336, w: 0.054, h: 0.05 },
];

const smooth = (from: number, to: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** `columns` is how many dots wide the cat will be. */
export function readCat(picture: HTMLImageElement, columns: number): Cat | null {
  const ratio = picture.naturalHeight / picture.naturalWidth;
  // Two samples per dot: enough detail, and nothing finer that would flicker.
  const width = Math.round(columns * 2);
  const height = Math.round(width * ratio);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(picture, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);

  /** One channel at a spot, blended from the four samples around it. */
  const read = (u: number, v: number, channel: number) => {
    const x = Math.min(width - 1.001, Math.max(0, u * width - 0.5));
    const y = Math.min(height - 1.001, Math.max(0, v * height - 0.5));
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const i = (y0 * width + x0) * 4 + channel;
    const j = i + width * 4;
    return (
      ((data[i] * (1 - fx) + data[i + 4] * fx) * (1 - fy) +
        (data[j] * (1 - fx) + data[j + 4] * fx) * fy) /
      255
    );
  };

  /** The eye itself: iris, pupil and a glint, or the lid when it blinks. */
  const eyeAt = (x: number, y: number, mood: Mood) => {
    // x and y run from -1 to 1 across the eye.
    const lid = -1.1 + mood.blink * 1.75;
    if (y < lid) {
      const line = Math.abs(y - lid) < 0.3 && mood.blink > 0.5;
      return mood.dark ? (line ? 0.02 : 0.5) : line ? 1 : 0.16;
    }
    const px = x - mood.lookX * 0.34;
    const py = y - mood.lookY * 0.28;
    const pupil = Math.sqrt((px / 0.52) ** 2 + (py / 0.64) ** 2);
    const glint = Math.hypot(px + 0.2, py + 0.26) < 0.19;
    const rim = Math.hypot(x, y) > 0.9;
    if (mood.dark) return glint ? 1 : pupil < 1 ? 0 : rim ? 0.45 : 1;
    return glint ? 0 : pupil < 1 ? 1 : rim ? 0.85 : 0.1;
  };

  return {
    ratio,
    covers(u, v) {
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const x = u + a * 0.028;
          const y = v + b * 0.028;
          if (read(x, y, 0) > 0.03 || read(x, y, 1) > 0.03) return true;
        }
      return false;
    },
    at(u, v, mood) {
      // Spots that stick out move more than the rest, so the head turns.
      const out = read(u, v, 2) - 0.36;
      let x = u - mood.lookX * out * 0.085;
      const y = v - mood.lookY * out * 0.07 + mood.breath * v * 0.012;
      if (y < 0.2) {
        const tip = (0.2 - y) * 0.9;
        x += (x < 0.5 ? mood.leftEar : mood.rightEar) * tip;
      }
      for (const eye of EYES) {
        const ex = (x - eye.x) / eye.w;
        const ey = (y - eye.y) / eye.h;
        if (ex * ex + ey * ey < 1) return eyeAt(ex, ey, mood);
      }
      const seen = read(x, y, mood.dark ? 0 : 1);
      return smooth(0.03, 0.92, seen * 1.06);
    },
  };
}
