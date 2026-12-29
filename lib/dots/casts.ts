import { sprites } from "@/lib/pixel-sprites";

/** Solid things the dots can show. Each one is traced ray by ray. */
export type Shape = "block" | "penguin" | "terminal" | "pickaxe";

export type Pose = { yaw: number; pitch: number; roll: number };

/** Returned where a ray hits nothing. */
export const NOTHING = -1;

/** How far the eye is from the middle of the shape, which is 2 wide. */
const EYE = 5.4;
const LIGHT = [-0.44, -0.66, 0.61];

// The ray and the light, seen from the shape. Shared to avoid making objects.
let ox = 0;
let oy = 0;
let oz = 0;
let dx = 0;
let dy = 0;
let dz = 0;
let lx = 0;
let ly = 0;
let lz = 0;
let turn = new Float64Array(9);

/** Turns the shape. Call before tracing a frame. */
export function setPose({ yaw, pitch, roll }: Pose) {
  const sy = Math.sin(yaw);
  const cy = Math.cos(yaw);
  const sp = Math.sin(pitch);
  const cp = Math.cos(pitch);
  const sr = Math.sin(roll);
  const cr = Math.cos(roll);
  turn = Float64Array.of(
    cr * cy - sr * sy * sp, -sr * cp, cr * sy + sr * cy * sp,
    sr * cy + cr * sy * sp, cr * cp, sr * sy - cr * cy * sp,
    -sy * cp, sp, cy * cp,
  );
  lx = turn[0] * LIGHT[0] + turn[3] * LIGHT[1] + turn[6] * LIGHT[2];
  ly = turn[1] * LIGHT[0] + turn[4] * LIGHT[1] + turn[7] * LIGHT[2];
  lz = turn[2] * LIGHT[0] + turn[5] * LIGHT[1] + turn[8] * LIGHT[2];
}

const lit = (tone: number, nx: number, ny: number, nz: number) =>
  tone * (0.34 + 0.78 * Math.max(0, nx * lx + ny * ly + nz * lz));

/** Small repeatable noise, so the block has the same pixels on every visit. */
const noise = (x: number, y: number, seed: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

// What the last box test found: where the ray enters, leaves, and through what.
let enter = 0;
let leave = 0;
let axis = 0;
function box(w: number, h: number, d: number) {
  enter = -Infinity;
  leave = Infinity;
  for (let a = 0; a < 3; a++) {
    const from = a === 0 ? ox : a === 1 ? oy : oz;
    const way = (a === 0 ? dx : a === 1 ? dy : dz) || 1e-9;
    const half = a === 0 ? w : a === 1 ? h : d;
    let near = (-half - from) / way;
    let far = (half - from) / way;
    if (near > far) [near, far] = [far, near];
    if (near > enter) {
      enter = near;
      axis = a;
    }
    if (far < leave) leave = far;
  }
  return enter < leave;
}

/** A grass block, eight pixels to a side. */
const CELLS = 8;
const pixels = new Map<number, number>();
function blockPixel(face: number, i: number, j: number) {
  const key = face * 64 + j * 8 + i;
  let tone = pixels.get(key);
  if (tone === undefined) {
    if (face === 0) tone = 0.78 + 0.22 * noise(i, j, 1);
    else {
      const grass = j < 1 + Math.floor(noise(i, face, 2) * 2.4);
      tone = grass ? 0.95 : 0.26 + 0.4 * noise(i, j, face + 3);
    }
    pixels.set(key, tone);
  }
  return tone;
}
function block() {
  const half = 0.58;
  if (!box(half, half, half)) return NOTHING;
  const x = (ox + dx * enter) / half;
  const y = (oy + dy * enter) / half;
  const z = (oz + dz * enter) / half;
  let face = 0;
  let a = x;
  let b = z;
  let nx = 0;
  let ny = 0;
  let nz = 0;
  if (axis === 1) ny = y < 0 ? -1 : 1;
  else if (axis === 0) {
    nx = x < 0 ? -1 : 1;
    face = x < 0 ? 1 : 2;
    a = z;
    b = y;
  } else {
    nz = z < 0 ? -1 : 1;
    face = z < 0 ? 3 : 4;
    b = y;
  }
  const u = Math.min(CELLS - 0.001, ((a + 1) / 2) * CELLS);
  const v = Math.min(CELLS - 0.001, ((b + 1) / 2) * CELLS);
  const i = Math.max(0, Math.floor(u));
  const j = Math.max(0, Math.floor(v));
  const seam = Math.abs(u - i - 0.5) > 0.45 || Math.abs(v - j - 0.5) > 0.45;
  return lit(blockPixel(face, i, j) * (seam ? 0.45 : 1), nx, ny, nz);
}

/** A penguin put together from rounded parts: middle, size, lean, tone. */
const PARTS = [
  [0, 0.27, 0, 0.5, 0.6, 0.44, 0, 0.3],
  [0, -0.5, 0.02, 0.36, 0.36, 0.34, 0, 0.3],
  [-0.52, 0.2, 0, 0.11, 0.42, 0.2, 0.3, 0.42],
  [0.52, 0.2, 0, 0.11, 0.42, 0.2, -0.3, 0.42],
  [0, -0.4, 0.33, 0.15, 0.075, 0.2, 0, 0.8],
  [-0.24, 0.87, 0.16, 0.2, 0.08, 0.28, 0, 0.8],
  [0.24, 0.87, 0.16, 0.2, 0.08, 0.28, 0, 0.8],
].map((p) => [...p, Math.cos(p[6]), Math.sin(p[6])]);
function penguin() {
  let best = Infinity;
  let found = -1;
  for (let k = 0; k < PARTS.length; k++) {
    const p = PARTS[k];
    const rx = ox - p[0];
    const ry = oy - p[1];
    const ax = (rx * p[8] + ry * p[9]) / p[3];
    const ay = (ry * p[8] - rx * p[9]) / p[4];
    const az = (oz - p[2]) / p[5];
    const bx = (dx * p[8] + dy * p[9]) / p[3];
    const by = (dy * p[8] - dx * p[9]) / p[4];
    const bz = dz / p[5];
    const a = bx * bx + by * by + bz * bz;
    const b = ax * bx + ay * by + az * bz;
    const under = b * b - a * (ax * ax + ay * ay + az * az - 1);
    if (under < 0) continue;
    const t = (-b - Math.sqrt(under)) / a;
    if (t < best) {
      best = t;
      found = k;
    }
  }
  if (found < 0) return NOTHING;
  const p = PARTS[found];
  const x = ox + dx * best;
  const y = oy + dy * best;
  const z = oz + dz * best;
  const rx = x - p[0];
  const ry = y - p[1];
  const ux = (rx * p[8] + ry * p[9]) / (p[3] * p[3]);
  const uy = (ry * p[8] - rx * p[9]) / (p[4] * p[4]);
  let nx = ux * p[8] - uy * p[9];
  let ny = uy * p[8] + ux * p[9];
  let nz = (z - p[2]) / (p[5] * p[5]);
  const length = Math.hypot(nx, ny, nz);
  nx /= length;
  ny /= length;
  nz /= length;
  let tone = p[7];
  if (found === 0 && z > 0.05 && (x / 0.37) ** 2 + ((y - 0.33) / 0.5) ** 2 < 1) tone = 1.05;
  if (found === 1 && z > 0) {
    if (((Math.abs(x) - 0.135) / 0.12) ** 2 + ((y + 0.55) / 0.145) ** 2 < 1) tone = 1.15;
    if (((Math.abs(x) - 0.12) / 0.055) ** 2 + ((y + 0.54) / 0.076) ** 2 < 1) tone = 0;
  }
  return lit(tone, nx, ny, nz) + (tone < 0.5 && tone > 0 ? 0.05 : 0);
}

/** A terminal window with some thickness, and a cursor that blinks. */
let cursor = true;
export const blinkCursor = (on: boolean) => {
  cursor = on;
};
function terminal() {
  const w = 0.94;
  const h = 0.7;
  if (!box(w, h, 0.1)) return NOTHING;
  const x = ox + dx * enter;
  const y = oy + dy * enter;
  const front = axis === 2 && oz > 0;
  if (axis !== 2) return 0.6;
  if (Math.min(w - Math.abs(x), h - Math.abs(y)) < 0.045) return 1;
  if (!front) return 0.12;
  if (y < -h + 0.22) {
    for (let k = 0; k < 3; k++)
      if (Math.hypot(x + w - 0.15 - k * 0.15, y + h - 0.125) < 0.05) return 1;
    return y > -h + 0.185 ? 0.85 : 0.16;
  }
  const leg = Math.abs(y - 0.08);
  if (leg < 0.27 && Math.abs(x + 0.4 + leg * 1.05) < 0.085) return 1;
  if (cursor && y > 0.25 && y < 0.35 && x > -0.24 && x < 0.18) return 1;
  return 0.05;
}

/** The pickaxe icon with every pixel turned into a little cube. */
const ROWS: readonly string[] = sprites.pickaxe.rows;
const TALL = ROWS.length;
const WIDE = ROWS[0].length;
const CUBE = 1.92 / TALL;
const TONES: Record<string, number> = { T: 1, t: 0.66, a: 0.8, b: 0.5 };
const LEAN = 0.72;
const LEAN_COS = Math.cos(LEAN);
const LEAN_SIN = Math.sin(LEAN);
const toneAt = (c: number, r: number) =>
  r < 0 || c < 0 || r >= TALL || c >= WIDE ? 0 : (TONES[ROWS[r][c]] ?? 0);
function pickaxe() {
  // Undo the lean, so the pixels line up with the axes.
  const tiltedX = ox;
  const tiltedDx = dx;
  ox = tiltedX * LEAN_COS + oy * LEAN_SIN;
  oy = oy * LEAN_COS - tiltedX * LEAN_SIN;
  dx = tiltedDx * LEAN_COS + dy * LEAN_SIN;
  dy = dy * LEAN_COS - tiltedDx * LEAN_SIN;
  if (!box((WIDE * CUBE) / 2, 0.96, CUBE * 0.8)) return NOTHING;
  let t = enter + 1e-6;
  const x = (ox + dx * t) / CUBE + WIDE / 2;
  const y = (oy + dy * t) / CUBE + TALL / 2;
  let c = Math.floor(x);
  let r = Math.floor(y);
  const stepX = dx < 0 ? -1 : 1;
  const stepY = dy < 0 ? -1 : 1;
  const everyX = Math.abs(CUBE / (dx || 1e-9));
  const everyY = Math.abs(CUBE / (dy || 1e-9));
  let nextX = t + (dx < 0 ? x - c : c + 1 - x) * everyX;
  let nextY = t + (dy < 0 ? y - r : r + 1 - y) * everyY;
  let side = axis;
  for (let n = 0; n < 40 && t < leave; n++) {
    const tone = toneAt(c, r);
    if (tone) {
      const nx = side === 0 ? -stepX : 0;
      const ny = side === 1 ? -stepY : 0;
      return lit(tone, nx * LEAN_COS - ny * LEAN_SIN, ny * LEAN_COS + nx * LEAN_SIN, side === 2 ? (dz < 0 ? 1 : -1) : 0);
    }
    if (nextX < nextY) {
      t = nextX;
      nextX += everyX;
      c += stepX;
      side = 0;
    } else {
      t = nextY;
      nextY += everyY;
      r += stepY;
      side = 1;
    }
  }
  return NOTHING;
}

const tracers: Record<Shape, () => number> = { block, penguin, terminal, pickaxe };

/** How bright the shape is at a spot between -1 and 1, or NOTHING. */
export function trace(shape: Shape, x: number, y: number) {
  ox = turn[6] * EYE;
  oy = turn[7] * EYE;
  oz = turn[8] * EYE;
  dx = turn[0] * x + turn[3] * y - turn[6] * EYE;
  dy = turn[1] * x + turn[4] * y - turn[7] * EYE;
  dz = turn[2] * x + turn[5] * y - turn[8] * EYE;
  return tracers[shape]();
}
